from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from django.views.decorators.cache import never_cache
from django.views.decorators.http import require_GET
from .models import Course, Announcement, FAQ


@require_GET
@never_cache
def faqs(request):
    items = FAQ.objects.filter(is_active=True).values('id', 'title', 'message', 'keywords', 'link_url')
    return JsonResponse({'faqs': list(items)})

def serialize_course(course):
    return {'id': course.slug, 'name': course.name, 'department': course.department, 'duration': course.duration,
            'description': course.description, 'eligibility': course.eligibility,
            'modules': [line.strip() for line in course.syllabus.splitlines() if line.strip()],
            'career': course.career, 'image': '/backend-media/' + course.image.name if course.image else course.image_path or '/images/students.jpg',
            'totalSeats': course.total_seats, 'filledSeats': course.filled_seats,
            'availableSeats': course.available_seats, 'featured': course.featured,
            'updatedAt': course.updated_at.isoformat()}

@require_GET
@never_cache
def courses(request):
    return JsonResponse({'courses': [serialize_course(c) for c in Course.objects.filter(is_published=True)]})

@require_GET
@never_cache
def course_detail(request, slug):
    return JsonResponse(serialize_course(get_object_or_404(Course, slug=slug, is_published=True)))

@require_GET
@never_cache
def announcement(request):
    items = [{'id': item.pk, 'message': item.message, 'linkLabel': item.link_label,
              'linkUrl': item.link_url, 'tone': item.tone} for item in Announcement.live()]
    return JsonResponse({'announcements': items, 'announcement': items[0] if items else None})

@require_GET
@never_cache
def health(request):
    Course.objects.exists()
    return JsonResponse({'status': 'ok'})
