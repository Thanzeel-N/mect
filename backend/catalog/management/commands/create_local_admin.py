import secrets
from pathlib import Path
from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError

class Command(BaseCommand):
    help = 'Create a local admin with a random password saved outside version control.'

    def handle(self, *args, **options):
        if not settings.DEBUG:
            raise CommandError('Use createsuperuser interactively in production.')
        User = get_user_model()
        if User.objects.filter(username='mectadmin').exists():
            self.stdout.write('Local admin already exists; password unchanged.')
            return
        password = secrets.token_urlsafe(24)
        destination = Path(settings.BASE_DIR) / '.admin-credentials.txt'
        with destination.open('x', encoding='utf-8') as file:
            file.write('Local staff portal: http://127.0.0.1:8000/' + settings.STAFF_PATH + '\nUsername: mectadmin\nPassword: ' + password + '\nChange your password after first login. Do not share or commit this file.\n')
        User.objects.create_superuser('mectadmin', '', password)
        self.stdout.write('Local admin created. Credentials saved in backend/.admin-credentials.txt (not printed).')
