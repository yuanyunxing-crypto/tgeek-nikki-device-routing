'use strict';
'require view';
'require form';
'require rpc';
'require ui';
'require network';

const info = rpc.declare({object: 'tgeek-nikki', method: 'info'});
const apply = rpc.declare({object: 'tgeek-nikki', method: 'apply', reject: true});
const commit = rpc.declare({object: 'uci', method: 'commit', params: ['config'], reject: true});

const revert = rpc.declare({object: 'uci', method: 'revert', params: ['config'], reject: true});
const config = 'tgeek_nikki';

return view.extend({
	handleSaveApply: null,
	handleSave: null,
	handleReset: null,
	load: function() {
		return Promise.all([info(), network.getHostHints().catch(() => null)]);
	},
	render: function(data) {
		const [status, hints] = data;
		const map = new form.Map(config, '设备分流',
			'弹窗保存后，可在页面底部应用或复原设备分流。');
		const general = map.section(form.NamedSection, 'main', 'settings');
		const enabled = general.option(form.Flag, 'enabled', '启用设备分流');
		enabled.rmempty = false;
		const devices = map.section(form.GridSection, 'policy', '设备应用规则');
		devices.addremove = true;
		devices.anonymous = true;
		let option = devices.option(form.Value, 'label', '设备名称');
		option = devices.option(form.DynamicList, 'source', '设备 IPv4 / IPv6');
		option.datatype = 'or(ipaddr,cidr4,cidr6)';
		option.description = '在同一行添加该设备的 IPv4 和 IPv6。任意地址命中即使用同一策略。临时 IPv6 地址变化后需更新。';
		if (hints) {
			const addresses = new Set();
			for (const [mac, name] of hints.getMACHints()) {
				for (const ip of [hints.getIPAddrByMACAddr(mac), hints.getIP6AddrByMACAddr(mac)]) {
					if (ip && !addresses.has(ip)) {
						option.value(ip, `${name || mac} · ${mac} · ${ip}`);
						addresses.add(ip);
					}
				}
			}
		}
		option.rmempty = false;
		const modes = {
			multi: '按应用分别指定出口',
			split: '国内直连，国外走选定组',
			global: '国内外公网都走选定组',
			app: '只指定一个应用（旧版）'
		};
		option = devices.option(form.ListValue, 'mode', '分流方式');
		for (const [value, label] of Object.entries(modes))
			option.value(value, label);
		option.default = 'multi';
		option.textvalue = function(section) {
			const mode = this.cfgvalue(section);
			return Object.prototype.hasOwnProperty.call(modes, mode) ? modes[mode] : '未设置';
		};
		option.rmempty = false;
		option = devices.option(form.ListValue, 'app', '应用');
		for (const app of status.apps || [])
			option.value('nikki:' + app, app);
		option.value('gemini', 'Gemini（内置）');
		option.value('youtube', 'YouTube（内置）');
		option.depends('mode', 'app');
		for (const [app, label] of [
			...(status.apps || []).map(name => ['nikki:' + name, name]),
			['youtube', 'YouTube（内置）'], ['gemini', 'Gemini（内置）']
		]) {
			const key = 'route_' + Array.from(new TextEncoder().encode(app),
				byte => byte.toString(16).padStart(2, '0')).join('');
			const route = devices.option(form.ListValue, key, label);
			route.modalonly = true;
			route.depends('mode', 'multi');
			route.value('', '继承 Nikki 原规则');
			for (const target of status.groups || [])
				route.value(target);
			route.cfgvalue = function(section) {
				const value = form.ListValue.prototype.cfgvalue.call(this, section);
				return typeof value === 'string' ? value.split('\t')[1] : '';
			};
			route.write = function(section, target) {
				return form.ListValue.prototype.write.call(this, section, app + '\t' + target);
			};
		}
		option = devices.option(form.ListValue, 'group', '策略组');
		for (const group of status.groups || [])
			option.value(group);
		option.depends('mode', 'app');
		option.depends('mode', 'split');
		option.depends('mode', 'global');
		option.rmempty = false;
		let busy = false;
		const button = (label, style, action) => E('button', {
			type: 'button',
			class: 'cbi-button ' + style,
			click: ui.createHandlerFn(this, async () => {
				if (busy)
					return;
				busy = true;
				try {
					await action();
				} catch (error) {
					ui.addNotification(null, E('p', {}, error.message || String(error)), 'error');
				} finally {
					busy = false;
				}
			})
		}, label);

		return map.render().then(node => E('div', {}, [
			status.bypass ? E('p', {}, '国内 IP 绕过已开启，严格全局模式不可用。') : E('span'),
			node,
			E('div', {class: 'cbi-page-actions'}, [
				button('保存并应用', 'cbi-button-apply', async () => {
					await map.save();
					await commit(config);
					await ui.changes.init();
					const result = await apply();
					ui.addNotification(null, E('p', {}, result.message || '应用失败'),
						result.ok ? 'info' : 'error');
				}),
				button('保存', 'cbi-button-save', async () => {
					await map.save();
					await ui.changes.init();
					ui.addNotification(null, E('p', {}, '已暂存设备分流，请点「保存并应用」使规则生效。'), 'info');
				}),
				button('复原', 'cbi-button-reset', async () => {
					if (!window.confirm('放弃设备分流尚未提交的更改？'))
						return;
					await revert(config);
					window.location.reload();
				})
			])
		]));
	}
});
