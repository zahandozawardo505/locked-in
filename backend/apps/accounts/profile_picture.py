import base64
import binascii
from io import BytesIO

from PIL import Image, UnidentifiedImageError
from rest_framework import serializers


def normalize_profile_picture(value):
    if not value:
        return ''
    try:
        header, encoded = value.split(',', 1)
        mime = header.removeprefix('data:').removesuffix(';base64')
        if header != f'data:{mime};base64' or mime not in ('image/jpeg', 'image/png', 'image/webp'):
            raise ValueError
        raw = base64.b64decode(encoded, validate=True)
        if len(raw) > 2 * 1024 * 1024:
            raise ValueError
        with Image.open(BytesIO(raw)) as image:
            if image.format != {'image/jpeg': 'JPEG', 'image/png': 'PNG', 'image/webp': 'WEBP'}[mime]:
                raise ValueError
            if image.width > 512 or image.height > 512:
                raise ValueError
            image.load()
            background = Image.new('RGB', image.size, '#252927')
            if 'A' in image.getbands():
                background.paste(image.convert('RGBA'), mask=image.getchannel('A'))
            else:
                background.paste(image.convert('RGB'))
            output = BytesIO()
            background.save(output, format='JPEG', quality=85)
        return 'data:image/jpeg;base64,' + base64.b64encode(output.getvalue()).decode('ascii')
    except (ValueError, OSError, binascii.Error, UnidentifiedImageError, Image.DecompressionBombError):
        raise serializers.ValidationError('Choose a valid JPEG, PNG, or WebP image resized to at most 512 pixels.')
