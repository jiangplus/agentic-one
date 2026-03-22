// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

// https://astro.build/config
export default defineConfig({
	integrations: [
		starlight({
			title: 'Open Protocols Portal',
			description: 'Documentation for open protocols: ERC-8004, ERC-8183, A2A, A2UI, AP2, UCP, and x402',
			social: [
				{ icon: 'github', label: 'GitHub', href: 'https://github.com' },
			],
			defaultLocale: 'root',
			locales: {
				root: { label: 'English', lang: 'en' },
				zh: { label: '中文', lang: 'zh-CN' },
			},
			sidebar: [
				{
					label: 'Home',
					slug: 'index',
				},
				{
					label: 'Standards',
					translations: {
						zh: '标准',
					},
					autogenerate: { directory: 'standards' },
				},
				{
					label: 'Agent2Agent (A2A)',
					translations: {
						zh: '代理到代理协议',
					},
					autogenerate: { directory: 'a2a' },
				},
				{
					label: 'Agent-to-UI (A2UI)',
					translations: {
						zh: '代理到用户界面',
					},
					autogenerate: { directory: 'a2ui' },
				},
				{
					label: 'Agent Payments (AP2)',
					translations: {
						zh: '代理支付协议',
					},
					autogenerate: { directory: 'ap2' },
				},
				{
					label: 'Universal Commerce (UCP)',
					translations: {
						zh: '通用商务协议',
					},
					autogenerate: { directory: 'ucp' },
				},
				{
					label: 'x402 HTTP Payment',
					translations: {
						zh: 'x402 HTTP 支付',
					},
					autogenerate: { directory: 'x402' },
				},
			],
		}),
	],
});
