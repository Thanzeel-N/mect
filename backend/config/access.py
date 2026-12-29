from django.conf import settings
from django.http import HttpResponseNotFound


class StaffAccess:
    """Only the direct, loopback-only staff service can resolve staff views."""
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        if request.path_info.startswith('/' + settings.STAFF_PATH.rstrip('/')):
            local = request.META.get('REMOTE_ADDR') in ('127.0.0.1', '::1')
            host = request.get_host().lower().split(':', 1)[0]
            forwarded = any(key == 'HTTP_FORWARDED' or key.startswith('HTTP_X_FORWARDED')
                            or key == 'HTTP_X_REAL_IP' for key in request.META)
            if not local or forwarded or host not in ('localhost', '127.0.0.1'):
                return HttpResponseNotFound('Page not found')
            request.urlconf = 'config.staff_urls'
        response = self.get_response(request)
        origin = request.headers.get('Origin')
        if request.path_info == '/' + settings.STAFF_PATH + 'workspace/' and origin in settings.STAFF_FRONTENDS:
            response['Access-Control-Allow-Origin'] = origin
            response['Access-Control-Allow-Credentials'] = 'true'
            response.headers.setdefault('Vary', 'Cookie')
            response['Vary'] += ', Origin'
        return response
