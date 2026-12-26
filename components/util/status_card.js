import React, { useEffect } from 'react';
import SmallArrow from './small_arrow';
import { useStoredValue, writeStored } from '../../lib/hooks/useStoredValue';

export default function StatusCard({ id, visible, openSettings, lockScreen, shutDown }) {
	const soundLevel = useStoredValue('sound-level') || 75;
	const brightnessLevel = useStoredValue('brightness-level') || 100;

	useEffect(() => {
		document.getElementById('monitor-screen').style.filter = `brightness(${3 / 400 * brightnessLevel + 0.25})`;
	}, [brightnessLevel]);

	return (
		<div
			id={id}
			role="group"
			aria-label="System menu"
			className={`
				absolute rounded-xl py-3 top-10 right-2
				shadow-2xl border border-white/10
				bg-ub-cool-grey/95 backdrop-blur-xl
				${visible ? 'visible animateShow' : 'invisible'}
			`}
		>
			{/* Arrow */}
			<div className="absolute w-0 h-0 -top-1.5 right-6 top-arrow-up" />

			{/* Sliders Section */}
			<div className="px-4 pb-3 border-b border-white/10">
				<Slider
					label="Volume"
					icon="./themes/Yaru/status/audio-headphones-symbolic.svg"
					name="headphone_range"
					value={soundLevel}
					onChange={(value) => writeStored('sound-level', value)}
				/>
				<Slider
					label="Brightness"
					icon="./themes/Yaru/status/display-brightness-symbolic.svg"
					name="brightness_range"
					value={brightnessLevel}
					onChange={(value) => writeStored('brightness-level', value)}
				/>
			</div>

			{/* Status Items */}
			<div className="py-2 border-b border-white/10">
				<StatusItem
					icon="./themes/Yaru/status/network-wireless-signal-good-symbolic.svg"
					label="Wi-Fi"
					value="Connected"
					hasArrow
				/>
				<StatusItem
					icon="./themes/Yaru/status/bluetooth-symbolic.svg"
					label="Bluetooth"
					value="Off"
					hasArrow
				/>
				<StatusItem
					icon="./themes/Yaru/status/battery-good-symbolic.svg"
					label="Battery"
					value="75%"
					hasArrow
				/>
			</div>

			{/* Actions */}
			<div className="pt-2">
				<ActionItem
					icon="./themes/Yaru/status/emblem-system-symbolic.svg"
					label="Settings"
					onClick={openSettings}
				/>
				<ActionItem
					icon="./themes/Yaru/status/changes-prevent-symbolic.svg"
					label="Lock Screen"
					onClick={lockScreen}
				/>
				<ActionItem
					icon="./themes/Yaru/status/system-shutdown-symbolic.svg"
					label="Power Off"
					onClick={shutDown}
					hasArrow
				/>
			</div>
		</div>
	);
}

function Slider({ label, icon, name, value, onChange }) {
	return (
		<div className="py-2 flex items-center gap-3 group">
			<div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center group-hover:bg-white/10 transition-colors">
				<img width="16" height="16" src={icon} alt="" />
			</div>
			<input
				type="range"
				aria-label={label}
				className="ubuntu-slider flex-1"
				name={name}
				min="0"
				max="100"
				step="1"
				value={value}
				onChange={(e) => onChange(e.target.value)}
			/>
			<span className="text-xs text-gray-400 w-8 text-right">{value}%</span>
		</div>
	);
}

function StatusItem({ icon, label, value, hasArrow }) {
	return (
		<div className="w-64 px-4 py-2 flex items-center gap-3 hover:bg-white/5 cursor-pointer transition-colors">
			<div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
				<img width="16" height="16" src={icon} alt="" />
			</div>
			<div className="flex-1 flex items-center justify-between">
				<span className="text-sm text-white">{label}</span>
				<div className="flex items-center gap-2">
					<span className="text-xs text-gray-400">{value}</span>
					{hasArrow && <SmallArrow angle="right" />}
				</div>
			</div>
		</div>
	);
}

function ActionItem({ icon, label, onClick, hasArrow }) {
	return (
		<button
			type="button"
			onClick={onClick}
			className="w-64 px-4 py-2 flex items-center gap-3 text-left hover:bg-white/5 focus-visible:bg-white/5 cursor-pointer transition-colors group"
		>
			<span className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center group-hover:bg-ub-orange/20 transition-colors">
				<img width="16" height="16" src={icon} alt="" />
			</span>
			<span className="flex-1 flex items-center justify-between">
				<span className="text-sm text-white group-hover:text-ub-orange transition-colors">{label}</span>
				{hasArrow && <SmallArrow angle="right" />}
			</span>
		</button>
	);
}
