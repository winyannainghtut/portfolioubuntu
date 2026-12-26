import React, { useCallback, useEffect, useRef, useState } from 'react';
import BootingScreen from './screen/booting_screen';
import Desktop from './screen/desktop';
import LockScreen from './screen/lock_screen';
import Navbar from './screen/navbar';
import { trackPage, trackEvent } from '../lib/analytics';
import * as storage from '../lib/storage';
import { wallpaperName } from '../lib/wallpapers';
import { useStoredValue, writeStored } from '../lib/hooks/useStoredValue';

const BOOT_MS = 2000;

export default function Ubuntu() {
	const [booting, setBooting] = useState(true);
	const bootDelay = useRef(null);
	const lockTimer = useRef(null);
	const desktop = useRef(null);
	const [activitiesOpen, setActivitiesOpen] = useState(false);
	const bgImageName = wallpaperName(useStoredValue('bg-image'));
	const isShutDown = useStoredValue('shut-down') === 'true';
	const isLocked = useStoredValue('screen-locked') === 'true' && !isShutDown;

	useEffect(() => {
		if (!booting) return undefined;
		if (bootDelay.current === null) {
			// The boot animation is only for the first visit
			bootDelay.current = storage.get('booting_screen') === null ? BOOT_MS : 0;
			storage.set('booting_screen', false);
		}
		const timer = setTimeout(() => setBooting(false), bootDelay.current);
		return () => clearTimeout(timer);
	}, [booting]);

	useEffect(() => () => clearTimeout(lockTimer.current), []);

	const leaveDesktop = () => {
		document.activeElement?.blur();
		setActivitiesOpen(false);
	};

	const lockScreen = () => {
		trackPage("/lock-screen", "Lock Screen");
		trackEvent("Screen Change", "Set Screen to Locked");
		leaveDesktop();
		// Locks after the click that chose it has finished, or that click would unlock again
		lockTimer.current = setTimeout(() => writeStored('screen-locked', true), 100);
	};

	const unLockScreen = useCallback(() => {
		trackPage("/desktop", "Desktop");
		writeStored('screen-locked', false);
	}, []);

	const changeBackgroundImage = useCallback((name) => writeStored('bg-image', name), []);

	const shutDown = () => {
		trackPage("/switch-off", "Switch Off");
		trackEvent("Screen Change", "Switched off the Ubuntu");
		leaveDesktop();
		writeStored('shut-down', true);
	};

	const turnOn = () => {
		trackPage("/desktop", "Desktop");
		bootDelay.current = BOOT_MS;
		setBooting(true);
		writeStored('shut-down', false);
	};

	// overflow-clip, unlike overflow-hidden, also stops focus and scrollIntoView from scrolling
	return (
		<div className="fixed inset-0 overflow-clip" id="monitor-screen">
			<LockScreen isLocked={isLocked} bgImgName={bgImageName} unLockScreen={unLockScreen} />
			<BootingScreen visible={booting} isShutDown={isShutDown} turnOn={turnOn} />
			{/* Behind the lock or power-off screen nothing can be focused or activated */}
			<div className="h-full w-full" inert={isLocked || isShutDown}>
				<Navbar
					activitiesOpen={activitiesOpen}
					toggleActivities={() => setActivitiesOpen((open) => !open)}
					openSettings={() => desktop.current?.openApp('settings')}
					lockScreen={lockScreen}
					shutDown={shutDown}
				/>
				<Desktop
					ref={desktop}
					active={!isLocked && !isShutDown}
					bgImageName={bgImageName}
					changeBackgroundImage={changeBackgroundImage}
					allAppsView={activitiesOpen}
					setAllAppsView={setActivitiesOpen}
				/>
			</div>
		</div>
	);
}
