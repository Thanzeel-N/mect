from django.contrib import admin
from .models import Course, Announcement, FAQ

admin.site.register(FAQ)

admin.site.site_header = 'MECT Edupark administration'
admin.site.site_title = 'MECT Admin'
admin.site.index_title = 'Manage your website'
admin.site.site_url = 'http://127.0.0.1:3000/'
admin.site.index_template = 'staff/overview.html'
admin.site.login_template = 'staff/signin.html'

@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    list_display = ['name', 'department', 'duration', 'total_seats', 'filled_seats', 'seats_remaining', 'is_published', 'featured']
    list_filter = ['is_published', 'featured', 'department']
    search_fields = ['name', 'slug', 'description']
    prepopulated_fields = {'slug': ('name',)}
    readonly_fields = ['seats_remaining', 'updated_at']
    fieldsets = [
        ('Programme', {'fields': ['name', 'slug', 'department', 'duration', 'description']}),
        ('Learning details', {'fields': ['eligibility', 'syllabus', 'career']}),
        ('Course photograph', {'fields': ['image', 'image_path']}),
        ('Seat availability', {'fields': ['total_seats', 'filled_seats', 'seats_remaining'],
            'description': 'Available seats = total seats minus filled seats. Leave total seats blank when not confirmed.'}),
        ('Website visibility', {'fields': ['is_published', 'featured', 'sort_order', 'updated_at']})]

    @admin.display(description='Available seats')
    def seats_remaining(self, obj):
        return obj.available_seats if obj.available_seats is not None else 'Not confirmed'

@admin.register(Announcement)
class AnnouncementAdmin(admin.ModelAdmin):
    list_display = ['title', 'message', 'is_active', 'priority', 'starts_at', 'ends_at']
    list_filter = ['is_active', 'tone']
    search_fields = ['title', 'message']
    readonly_fields = ['updated_at']
    fieldsets = [
        ('Bar content', {'fields': ['title', 'message', 'link_label', 'link_url', 'tone']}),
        ('Visibility and scheduling', {'fields': ['is_active', 'starts_at', 'ends_at', 'priority', 'updated_at'],
            'description': 'Enable the bar and optionally schedule it. All live announcements scroll together, highest priority first.'})]
