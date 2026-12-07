import {defineConfig} from '@playwright/test';
export default defineConfig({
 testDir:'./e2e', retries:process.env.CI?1:0, use:{baseURL:'http://127.0.0.1:6006',browserName:'chromium',headless:true},
 reporter:[['list'],['json',{outputFile:'quality-reports/playwright.json'}]],
 webServer:[{command:'python3 -m http.server 6006 --bind 127.0.0.1 --directory storybook-static',url:'http://127.0.0.1:6006',reuseExistingServer:!process.env.CI},{command:'python3 -m http.server 4173 --bind 127.0.0.1 --directory dist',url:'http://127.0.0.1:4173',reuseExistingServer:!process.env.CI},{command:'python3 -m http.server 4174 --bind 127.0.0.1 --directory package-consumer-dist',url:'http://127.0.0.1:4174',reuseExistingServer:!process.env.CI}]
});
