from django.contrib import admin

from .models import Comment, Like, Post


@admin.register(Post)
class PostAdmin(admin.ModelAdmin):
    list_display = ['author', 'category', 'created_at', 'is_hidden']
    list_filter = ['category', 'is_hidden']
    list_editable = ['is_hidden']
    search_fields = ['author__email', 'content']


@admin.register(Comment)
class CommentAdmin(admin.ModelAdmin):
    list_display = ['post_key', 'author', 'text', 'created_at']
    search_fields = ['author__email', 'text']


admin.site.register(Like)
