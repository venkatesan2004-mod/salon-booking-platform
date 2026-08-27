from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from django.contrib.auth.models import Group

# Unregister default User admin
admin.site.unregister(Group)

# Customize admin site
admin.site.site_header = "Salon Booking Platform Admin"
admin.site.site_title = "Salon Booking Platform"
admin.site.index_title = "Dashboard"