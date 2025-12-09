"""
Custom middleware for Railway deployment.
Allows Railway domains by modifying request.META before host validation.
"""
from django.utils.deprecation import MiddlewareMixin


class RailwayHostMiddleware(MiddlewareMixin):
    """
    Middleware to allow Railway domains by adding them to ALLOWED_HOSTS
    before Django's CommonMiddleware validates the host.
    """
    
    def process_request(self, request):
        host = request.get_host().split(':')[0]  # Remove port if present
        
        # If this is a Railway domain, add it to ALLOWED_HOSTS
        if host.endswith('.up.railway.app') or host.endswith('.railway.app'):
            from django.conf import settings
            # Add to ALLOWED_HOSTS if not already there
            if host not in settings.ALLOWED_HOSTS:
                settings.ALLOWED_HOSTS.append(host)
                # Also add the full host with port if present
                full_host = request.get_host()
                if full_host not in settings.ALLOWED_HOSTS:
                    settings.ALLOWED_HOSTS.append(full_host)
        
        return None
