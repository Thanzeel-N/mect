const {defineConfig}=require('@playwright/test');
module.exports=defineConfig({testDir:'./tests',fullyParallel:true,workers:2,use:{baseURL:'http://127.0.0.1:3000',browserName:'chromium',channel:'chrome',headless:true},webServer:{command:'npm.cmd run start -- --hostname 127.0.0.1',url:'http://127.0.0.1:3000',reuseExistingServer:!process.env.CI,timeout:60000}});
