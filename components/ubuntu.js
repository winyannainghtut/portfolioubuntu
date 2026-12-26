import React, { Component } from 'react';
import BootingScreen from './screen/booting_screen';
import Desktop from './screen/desktop';
import LockScreen from './screen/lock_screen';
import Navbar from './screen/navbar';
import { trackPage, trackEvent } from '../lib/analytics';
import * as storage from '../lib/storage';
import { wallpaperName } from '../lib/wallpapers';

export default class Ubuntu extends Component {
	constructor() {
		super();
		this.state = {
			screen_locked: false,
			bg_image_name: 'wall-2',
			booting_screen: true,
			shutDownScreen: false
		};
	}

	componentDidMount() {
		this.getLocalData();
	}

	setTimeOutBootScreen = () => {
		setTimeout(() => {
			this.setState({ booting_screen: false });
		}, 2000);
	};

	getLocalData = () => {
		// Get Previously selected Background Image
		let bg_image_name = storage.get('bg-image');
		if (bg_image_name !== null) {
			this.setState({ bg_image_name: wallpaperName(bg_image_name) });
		}

		let booting_screen = storage.get('booting_screen');
		if (booting_screen !== null) {
			// user has visited site before
			this.setState({ booting_screen: false });
		} else {
			// user is visiting site for the first time
			storage.set('booting_screen', false);
			this.setTimeOutBootScreen();
		}

		// get shutdown state
		let shut_down = storage.get('shut-down');
		if (shut_down === 'true') this.shutDown();
		else {
			// Get previous lock screen state
			let screen_locked = storage.get('screen-locked');
			if (screen_locked !== null) {
				this.setState({ screen_locked: screen_locked === 'true' });
			}
		}
	};

	lockScreen = () => {
		trackPage("/lock-screen", "Lock Screen");
		trackEvent("Screen Change", "Set Screen to Locked");

		document.getElementById('status-bar').blur();
		setTimeout(() => {
			this.setState({ screen_locked: true });
		}, 100); // waiting for all windows to close (transition-duration)
		storage.set('screen-locked', true);
	};

	unLockScreen = () => {
		trackPage("/desktop", "Desktop");

		window.removeEventListener('click', this.unLockScreen);
		window.removeEventListener('keypress', this.unLockScreen);

		this.setState({ screen_locked: false });
		storage.set('screen-locked', false);
	};

	changeBackgroundImage = (img_name) => {
		this.setState({ bg_image_name: img_name });
		storage.set('bg-image', img_name);
	};

	shutDown = () => {
		trackPage("/switch-off", "Switch Off");
		trackEvent("Screen Change", "Switched off the Ubuntu");

		document.getElementById('status-bar').blur();
		this.setState({ shutDownScreen: true });
		storage.set('shut-down', true);
	};

	turnOn = () => {
		trackPage("/desktop", "Desktop");

		this.setState({ shutDownScreen: false, booting_screen: true });
		this.setTimeOutBootScreen();
		storage.set('shut-down', false);
	};

	render() {
		return (
			<div className="w-screen h-screen overflow-hidden" id="monitor-screen">
				<LockScreen
					isLocked={this.state.screen_locked}
					bgImgName={this.state.bg_image_name}
					unLockScreen={this.unLockScreen}
				/>
				<BootingScreen
					visible={this.state.booting_screen}
					isShutDown={this.state.shutDownScreen}
					turnOn={this.turnOn}
				/>
				<Navbar lockScreen={this.lockScreen} shutDown={this.shutDown} />
				<Desktop bg_image_name={this.state.bg_image_name} changeBackgroundImage={this.changeBackgroundImage} />
			</div>
		);
	}
}
