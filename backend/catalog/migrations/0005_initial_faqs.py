from django.db import migrations


def seed(apps, schema_editor):
    faq = apps.get_model('catalog', 'FAQ')
    for title, message, keywords, link in [
        ('How do I apply?', 'Choose a course and prepare an enquiry on the admissions page. Send the email draft to admissions to confirm eligibility and the application process.', 'admissions, admission, apply, join, register, application, enrol, enroll, പ്രവേശനം', '/admissions#enquire'),
        ('What are the course fees?', 'Please call admissions on +91 97450 32022 for current fees. Mention the course you are interested in.', 'fees, fee, cost, price, tuition, charges, ഫീസ്', '/contact'),
        ('How can I contact MECT?', 'Call +91 97450 32022 or +91 97475 07217, or email info@mectedupark.com.', 'contact, phone, number, call, email, helpline, talk, human, ഫോൺ', '/contact'),
        ('Where is MECT Edupark?', 'Find us at Gandhidas Padi, Vengara P.O., Malappuram District, Kerala 676304. Please call ahead to arrange a visit.', 'where, location, address, directions, map, visit, campus, എവിടെ', '/contact'),
        ('Who can join a course?', 'Eligibility varies by course. Choose a programme to see its entry requirements, or ask me about a course by name.', 'eligibility, eligible, qualification, requirements, യോഗ്യത', '/courses'),
        ('Do you have a preschool?', 'Yes. Visit the MECT Preschool page for details and contact the team to plan a visit.', 'preschool, pre school, kindergarten, nursery', '/preschool'),
    ]:
        faq.objects.create(title=title, message=message, keywords=keywords, link_url=link)


class Migration(migrations.Migration):
    dependencies = [('catalog', '0004_faq')]
    operations = [migrations.RunPython(seed, migrations.RunPython.noop)]
