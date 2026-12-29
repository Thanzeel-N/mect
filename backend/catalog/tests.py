from datetime import timedelta
from django.contrib.auth import get_user_model
from django.test import TestCase
from django.utils import timezone
from .models import Announcement, Course, FAQ


class WebsiteTests(TestCase):
    def test_public_faqs(self):
        self.client.defaults['HTTP_HOST'] = '127.0.0.1:8000'
        item = FAQ.objects.create(title='Test question', message='Test answer', is_active=False)
        endpoint = '/api/faqs/'
        self.assertNotContains(self.client.get(endpoint), item.message)
        self.assertEqual(self.client.post(endpoint, {}).status_code, 405)
        item.is_active = True
        item.save()
        self.assertContains(self.client.get(endpoint), item.message)

    def test_staff_workspace(self):
        self.client.defaults['HTTP_HOST'] = '127.0.0.1:8000'
        url = '/staff/edupark/workspace/'
        self.assertEqual(set(self.client.get(url).json()), {'csrf'})
        self.assertEqual(self.client.get(url, HTTP_X_FORWARDED_FOR='127.0.0.1').status_code, 404)
        data = dict(action='add', kind='course', name='Staff course', slug='staff-course',
                    department='Technical', duration=6, description='Description',
                    eligibility='All', syllabus='One', total_seats=5, filled_seats=4, sort_order=0)
        self.client.force_login(get_user_model().objects.create_user('limited', is_staff=True))
        self.assertEqual(self.client.post(url, data).status_code, 403)
        self.assertEqual(self.client.get(url).json()['course']['items'], [])
        self.client.force_login(get_user_model().objects.create_superuser('manager'))
        self.assertEqual(self.client.post(url, data).status_code, 200)
        course = Course.objects.get(slug='staff-course')
        self.assertFalse(course.is_published)
        data.update(action='change', id=course.pk, version=course.updated_at.isoformat(),
                    is_published='on', filled_seats=6)
        self.assertEqual(self.client.post(url, data).status_code, 400)
        data['filled_seats'] = 2
        self.assertEqual(self.client.post(url, data).status_code, 200)
        self.assertEqual(self.client.get('/api/courses/staff-course/').json()['availableSeats'], 3)
        self.assertEqual(self.client.post(url, data).status_code, 409)

    def test_admin_and_catalogue(self):
        self.client.defaults['HTTP_HOST'] = '127.0.0.1:8000'
        url = '/staff/edupark/catalog/course/'
        self.assertEqual(self.client.get(url).status_code, 302)
        self.assertEqual(self.client.post('/api/courses/', {}).status_code, 405)
        self.client.force_login(get_user_model().objects.create_superuser('teststaff'))
        self.assertContains(self.client.get('/staff/edupark/'), 'Course availability')
        self.assertEqual(self.client.get(url, REMOTE_ADDR='192.0.2.1').status_code, 404)
        self.assertEqual(self.client.get(url, HTTP_X_FORWARDED_FOR='127.0.0.1').status_code, 404)
        self.assertEqual(self.client.get('/admin/').status_code, 404)
        data = dict(name='New course', slug='new-course', department='Creative',
                    duration=9, description='Design', eligibility='Anyone', syllabus='One\nTwo',
                    total_seats=10, filled_seats=11, sort_order=0, is_published='on')
        self.assertContains(self.client.post(url+'add/', data), 'Filled seats cannot exceed')
        data['filled_seats'] = 7
        self.assertEqual(self.client.post(url+'add/', data).status_code, 302)
        api = '/api/courses/new-course/'
        self.assertEqual(self.client.get(api).json()['availableSeats'], 3)
        pk = Course.objects.get(slug='new-course').pk
        data['filled_seats'] = 10
        self.client.post(f'{url}{pk}/change/', data)
        self.assertEqual(self.client.get(api).json()['availableSeats'], 0)
        data.pop('is_published')
        self.client.post(f'{url}{pk}/change/', data)
        self.assertEqual(self.client.get(api).status_code, 404)
        self.client.post(f'{url}{pk}/delete/', {'post': 'yes'})
        self.assertFalse(Course.objects.filter(pk=pk).exists())

    def test_announcement_window(self):
        now = timezone.now()
        items = Announcement.objects
        items.create(title='Later', message='Later', priority=9, is_active=True, starts_at=now+timedelta(hours=1))
        items.create(title='Past', message='Past', priority=9, is_active=True, ends_at=now)
        live = items.create(title='Now', message='Open day', is_active=True)
        endpoint = '/api/announcement/'
        self.assertEqual(self.client.get(endpoint).json()['announcement']['message'], 'Open day')
        second = items.create(title='Second', message='Admissions', priority=2, is_active=True)
        items.create(title='Blank', message='   ', is_active=True)
        messages = self.client.get(endpoint).json()['announcements']
        self.assertEqual([item['message'] for item in messages], ['Admissions', 'Open day'])
        second.is_active = False
        second.save()
        live.is_active = False
        live.save()
        self.assertIsNone(self.client.get(endpoint).json()['announcement'])
        self.assertEqual(self.client.get(endpoint).json()['announcements'], [])
