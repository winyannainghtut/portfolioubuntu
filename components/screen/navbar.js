import React, { useRef, useState } from 'react';
import Clock from '../util/clock';
import Status from '../util/status';
import StatusCard from '../util/status_card';
import { useClickOutside } from '../../lib/hooks/useClickOutside';

const ITEM = 'outline-none transition duration-100 ease-in-out border-b-2 border-transparent focus:border-ubb-orange py-1';

export default function Navbar({ activitiesOpen, toggleActivities, openSettings, lockScreen, shutDown }) {
	const [menuOpen, setMenuOpen] = useState(false);
	const menuRef = useRef(null);
	const statusButton = useRef(null);
	useClickOutside(menuRef, () => setMenuOpen(false));

	const choose = (action) => () => {
		setMenuOpen(false);
		action();
	};

	const closeOnEscape = (e) => {
		if (e.key !== 'Escape' || !menuOpen) return;
		e.stopPropagation();
		setMenuOpen(false);
		statusButton.current.focus();
	};

	return (
		<div className="main-navbar-vp absolute top-0 right-0 w-screen shadow-md flex flex-nowrap justify-between items-center bg-ub-grey text-ubt-grey text-sm select-none z-50">
			<button
				type="button"
				aria-expanded={activitiesOpen}
				onClick={toggleActivities}
				className={`pl-3 pr-3 cursor-default ${ITEM}`}
			>
				Activities
			</button>
			<div tabIndex="0" className={`pl-2 pr-2 text-xs md:text-sm ${ITEM}`}>
				<Clock />
			</div>
			<div ref={menuRef} className="relative" onKeyDown={closeOnEscape}>
				<button
					ref={statusButton}
					type="button"
					id="status-bar"
					aria-label="System status menu"
					aria-expanded={menuOpen}
					aria-controls="status-menu"
					onClick={() => setMenuOpen((open) => !open)}
					className={`block pr-3 pl-3 cursor-default ${ITEM}`}
				>
					<Status />
				</button>
				<StatusCard
					id="status-menu"
					visible={menuOpen}
					openSettings={choose(openSettings)}
					lockScreen={choose(lockScreen)}
					shutDown={choose(shutDown)}
				/>
			</div>
		</div>
	);
}
