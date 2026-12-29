const {test,expect}=require('@playwright/test');
test('catalogue filters and empty state work',async({page})=>{
 await page.goto('/courses?department=Technical');
 await expect(page.getByRole('status')).toHaveText('3 programmes found');
 await page.getByLabel('Find a programme').fill('solar');
 await expect(page.getByRole('status')).toHaveText('1 programme found');
 await page.getByLabel('Duration',{exact:true}).selectOption('12');
 await expect(page.getByRole('status')).toHaveText('0 programmes found');
 await page.getByRole('button',{name:'Reset filters'}).click();
 await expect(page.getByRole('status')).toHaveText('7 programmes found');
});
test('course to enquiry preserves selection and creates email draft',async({page})=>{
 await page.goto('/courses/solar-installation');
 await page.getByRole('link',{name:'Enquire about this course'}).click();
 await expect(page.getByLabel('Programme of interest')).toHaveValue('Solar Installation & Maintenance');
 await page.getByLabel('Full name').fill('Test Learner');
 await page.getByLabel('Email address').fill('learner@example.com');
 await page.getByLabel('What would you like to know?').fill('Please share the next course dates.');
 await page.getByRole('button',{name:'Prepare my enquiry'}).click();
 await expect(page.getByRole('heading',{name:'Your enquiry is ready.'})).toBeVisible();
 await expect(page.getByRole('link',{name:'Open email draft'})).toHaveAttribute('href',/mailto:info@mectedupark.com.*Test%20Learner/);
 await page.getByRole('button',{name:'Edit enquiry'}).click();
 await expect(page.getByLabel('Full name')).toHaveValue('Test Learner');
});
test('mobile navigation and pages have no horizontal overflow',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/');
 await page.getByRole('button',{name:'Menu'}).click();
 await page.getByRole('navigation').getByRole('link',{name:'Academics'}).click();
 await expect(page).toHaveURL(/\/courses$/);
 await expect(page.getByRole('button',{name:'Menu'})).toHaveAttribute('aria-expanded','false');
 for(const route of ['/','/about','/courses','/courses/graphic-design','/admissions','/campus','/contact','/preschool']){
  await page.goto(route);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),route).toBe(true);
  await expect(page.locator('h1')).toBeVisible();
 }
 await page.goto('/');await page.screenshot({path:'test-results/home-mobile.png',fullPage:true});
});
test('desktop images and navigation render without browser errors',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.setViewportSize({width:1440,height:1000});await page.goto('/');
 await page.locator('footer').scrollIntoViewIfNeeded();
 await page.waitForFunction(()=>Array.from(document.images).every(i=>i.complete&&i.naturalWidth>0));
 await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:'test-results/home-desktop.png',fullPage:true});
 expect(errors).toEqual([]);
 expect((await page.goto('/courses/not-a-course')).status()).toBe(404);
});
test('preschool FAQ opens and programme is preselected',async({page})=>{
 await page.goto('/preschool');
 await page.getByText('What ages can join?').click();
 await expect(page.getByText('Please contact MECT for current age groups')).toBeVisible();
 await page.getByRole('link',{name:'Ask about preschool'}).click();
 await expect(page.getByLabel('Programme of interest')).toHaveValue('Preschool');
});
