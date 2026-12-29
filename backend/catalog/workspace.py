from django import forms
from django.contrib.auth import login, logout
from django.contrib.admin.forms import AdminAuthenticationForm
from django.forms.models import model_to_dict
from django.http import JsonResponse
from django.middleware.csrf import get_token
from django.utils import timezone
from django.views.decorators.cache import never_cache
from django.views.decorators.http import require_http_methods
from .models import Announcement, Course, DEPARTMENTS, FAQ


class ProgrammeForm(forms.ModelForm):
    class Meta:
        model = Course
        fields = ('name', 'slug', 'department', 'duration', 'description', 'eligibility',
                  'syllabus', 'career', 'image', 'image_path', 'total_seats', 'filled_seats',
                  'is_published', 'featured', 'sort_order')


class NoticeForm(forms.ModelForm):
    class Meta:
        model = Announcement
        fields = ('title', 'message', 'link_label', 'link_url', 'tone', 'is_active',
                  'starts_at', 'ends_at', 'priority')


class FAQForm(forms.ModelForm):
    class Meta:
        model = FAQ
        fields = ('title', 'message', 'keywords', 'link_url', 'is_active')


FORMS = {'course': ProgrammeForm, 'announcement': NoticeForm, 'faq': FAQForm}


def record(item, form):
    data = model_to_dict(item, fields=form.Meta.fields, exclude=['image'])
    data.update(id=item.pk, version=item.updated_at.isoformat())
    if isinstance(item, Course):
        data['photo'] = item.image.url if item.image else ''
    elif isinstance(item, FAQ):
        data['status'] = 'Live' if item.is_active else 'Inactive'
    else:
        now = timezone.now()
        data['status'] = ('Inactive' if not item.is_active else
                          'Expired' if item.ends_at and item.ends_at <= now else
                          'Scheduled' if item.starts_at and item.starts_at > now else 'Live')
        for key in ('starts_at', 'ends_at'):
            data[key] = timezone.localtime(data[key]).replace(tzinfo=None).isoformat() if data[key] else ''
    return data


def error(message, status=400):
    return JsonResponse({'error': message}, status=status)


@never_cache
@require_http_methods(['GET', 'POST'])
def workspace(request):
    post = request.POST
    action = post.get('action')
    if request.method == 'POST':
        if action == 'login':
            form = AdminAuthenticationForm(request, data=post)
            if not form.is_valid():
                return error('Check your staff username and password.')
            login(request, form.get_user())
        elif action == 'logout':
            logout(request)
        else:
            kind = post.get('kind')
            if kind not in FORMS or action not in ('add', 'change', 'delete'):
                return error('Unknown operation.')
            user = request.user
            if not user.is_staff or not user.has_perm(f'catalog.{action}_{kind}'):
                return error('Sign in with permission to make this change.', 403)
            form_class = FORMS[kind]
            item = None
            if action != 'add':
                pk = post.get('id', '')
                if not pk.isdecimal() or len(pk) > 18:
                    return error('Invalid record.')
                item = form_class.Meta.model.objects.filter(pk=pk).first()
                if not item or post.get('version') != item.updated_at.isoformat():
                    return error('This record changed. Reload the dashboard before editing.', 409)
            if action == 'delete':
                item.delete()
            else:
                form = form_class(post, request.FILES, instance=item)
                if not form.is_valid():
                    return JsonResponse({'errors': form.errors}, status=400)
                form.save()

    data = {'csrf': get_token(request)}
    user = request.user
    if user.is_active and user.is_staff:
        data.update(username=user.get_username(), departments=[d[0] for d in DEPARTMENTS])
        for kind, form in FORMS.items():
            rights = [op for op in ('view', 'add', 'change', 'delete')
                      if user.has_perm(f'catalog.{op}_{kind}')]
            items = form.Meta.model.objects.all() if 'view' in rights or 'change' in rights else []
            data[kind] = {'rights': rights, 'items': [record(item, form) for item in items]}
    return JsonResponse(data)
