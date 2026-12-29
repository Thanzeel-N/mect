from django import template
from catalog.models import Course, Announcement

register = template.Library()


@register.simple_tag
def overview(user):
    data = {}
    if user.has_perms(['catalog.view_course']) or user.has_perm('catalog.change_course'):
        courses = list(Course.objects.all())
        published = [c for c in courses if c.is_published]
        confirmed = [c for c in published if c.total_seats is not None]
        data.update(courses=courses, published=len(published), confirmed=len(confirmed),
                    available=sum(c.available_seats for c in confirmed),
                    capacity=sum(c.total_seats for c in confirmed))
    if user.has_perm('catalog.view_announcement') or user.has_perm('catalog.change_announcement'):
        data['notices'] = Announcement.live()
    return data
