import json
from pathlib import Path
from django.db import migrations


def import_courses(apps, schema_editor):
    Course = apps.get_model("catalog", "Course")
    data = Path(__file__).resolve().parents[1] / "seed_courses.json"
    for index, row in enumerate(json.loads(data.read_text(encoding="utf-8"))):
        slug = row.pop('id')
        row['syllabus'] = '\n'.join(row.pop('modules'))
        row['image_path'] = row.pop('image')
        row.update(featured=index in (0, 4, 6), sort_order=index)
        Course.objects.using(schema_editor.connection.alias).get_or_create(slug=slug, defaults=row)


class Migration(migrations.Migration):
    dependencies = [("catalog", "0001_initial")]
    operations = [migrations.RunPython(import_courses, migrations.RunPython.noop)]
