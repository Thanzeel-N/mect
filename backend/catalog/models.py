import uuid
from pathlib import Path
from urllib.parse import urlsplit
from django.core.exceptions import ValidationError
from django.core.validators import FileExtensionValidator, MinValueValidator, MaxValueValidator
from django.db import models
from django.utils import timezone
from django.db.models import F, Q

DEPARTMENTS = [(x, x) for x in ['Technical', 'Computing', 'Creative', 'Business', 'Education']]

def image_path(instance, filename):
    return f'courses/{uuid.uuid4().hex}{Path(filename).suffix.lower()}'

def validate_image_size(value):
    if value.size > 5 * 1024 * 1024:
        raise ValidationError('Choose an image smaller than 5 MB.')

def validate_local_image(value):
    if value and (not value.startswith('/images/') or '..' in value or '\\' in value or '?' in value or '#' in value):
        raise ValidationError('Use a local /images/filename.jpg path or upload an image above.')

def validate_link(value):
    if not value:
        return
    if any(ord(c) < 32 for c in value) or '\\' in value:
        raise ValidationError('Enter a valid internal path or HTTPS URL.')
    parsed = urlsplit(value)
    internal = value.startswith('/') and not value.startswith('//')
    external = parsed.scheme == 'https' and bool(parsed.netloc) and not parsed.username and not parsed.password
    if not (internal or external):
        raise ValidationError('Use an internal path such as /admissions or an https:// URL.')

class Course(models.Model):
    name = models.CharField(max_length=160)
    slug = models.SlugField(unique=True, max_length=180, help_text='Unique page address. Keep it stable after publishing.')
    department = models.CharField(max_length=20, choices=DEPARTMENTS)
    duration = models.PositiveSmallIntegerField('duration in months', validators=[MinValueValidator(1), MaxValueValidator(120)])
    description = models.TextField(max_length=2000)
    eligibility = models.TextField(max_length=1000)
    syllabus = models.TextField(help_text='One module per line.')
    career = models.TextField(max_length=2000, blank=True)
    image = models.ImageField(upload_to=image_path, blank=True, validators=[validate_image_size, FileExtensionValidator(['jpg', 'jpeg', 'png', 'webp'])])
    image_path = models.CharField('existing image path', max_length=300, blank=True, validators=[validate_local_image],
                                  help_text='Optional: /images/solar-installation.jpg. An uploaded image takes precedence.')
    total_seats = models.PositiveIntegerField(null=True, blank=True, help_text='Leave blank if capacity is not yet confirmed. Zero means no seats.')
    filled_seats = models.PositiveIntegerField(default=0, help_text='Confirmed filled seats. This is managed by staff, not automatic booking.')
    is_published = models.BooleanField(default=True)
    featured = models.BooleanField(default=False, help_text='Show on the homepage (up to three featured programmes).')
    sort_order = models.PositiveIntegerField(default=0)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['sort_order', 'name']
        constraints = [
            models.CheckConstraint(condition=Q(duration__gte=1) & Q(duration__lte=120), name='course_valid_duration'),
            models.CheckConstraint(condition=(Q(total_seats__isnull=True, filled_seats=0) |
                Q(total_seats__isnull=False, filled_seats__lte=F('total_seats'))), name='course_valid_seats')]

    def clean(self):
        super().clean()
        if not self.name.strip():
            raise ValidationError({'name': 'Enter a course name.'})
        if not any(line.strip() for line in self.syllabus.splitlines()):
            raise ValidationError({'syllabus': 'Enter at least one module.'})
        if self.total_seats is None and self.filled_seats:
            raise ValidationError({'total_seats': 'Set the total capacity before entering filled seats.'})
        if self.total_seats is not None and self.filled_seats is not None and self.filled_seats > self.total_seats:
            raise ValidationError({'filled_seats': 'Filled seats cannot exceed total seats.'})

    @property
    def available_seats(self):
        return None if self.total_seats is None else self.total_seats - self.filled_seats

    def __str__(self):
        return self.name

class Announcement(models.Model):
    title = models.CharField(max_length=100, help_text='Internal label, visible only to staff.')
    message = models.CharField(max_length=300)
    link_label = models.CharField(max_length=60, blank=True)
    link_url = models.CharField(max_length=500, blank=True, validators=[validate_link])
    tone = models.CharField(max_length=12, choices=[('info', 'Teal'), ('highlight', 'Gold')], default='info')
    is_active = models.BooleanField(default=False)
    starts_at = models.DateTimeField(null=True, blank=True, help_text='Optional. Times are in Asia/Kolkata.')
    ends_at = models.DateTimeField(null=True, blank=True, help_text='Optional. This message stops showing at this time.')
    priority = models.PositiveIntegerField(default=0, help_text='Higher priority messages appear first.')
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-priority', '-updated_at', '-pk']
        constraints = [models.CheckConstraint(condition=Q(starts_at__isnull=True) | Q(ends_at__isnull=True) |
                           Q(ends_at__gt=F('starts_at')), name='announcement_valid_schedule')]

    @classmethod
    def live(cls):
        now = timezone.now()
        items = cls.objects.filter(is_active=True).filter(
            Q(starts_at__isnull=True) | Q(starts_at__lte=now),
            Q(ends_at__isnull=True) | Q(ends_at__gt=now))
        return [item for item in items if item.message.strip()]

    def clean(self):
        super().clean()
        if not self.message.strip():
            raise ValidationError({'message': 'Enter announcement text.'})
        if bool(self.link_label) != bool(self.link_url):
            raise ValidationError('Supply both the link label and URL, or leave both blank.')
        if self.starts_at and self.ends_at and self.ends_at <= self.starts_at:
            raise ValidationError({'ends_at': 'End time must be later than start time.'})

    def __str__(self):
        return self.title


class FAQ(models.Model):
    title = models.CharField('question', max_length=160, unique=True)
    message = models.TextField('answer', max_length=1200)
    keywords = models.CharField(max_length=400, blank=True)
    link_url = models.CharField(max_length=500, blank=True, validators=[validate_link])
    is_active = models.BooleanField(default=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['pk']
        verbose_name = 'FAQ'

    def __str__(self):
        return self.title
