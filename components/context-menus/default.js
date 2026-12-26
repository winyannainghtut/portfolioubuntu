import React from 'react';
import ContextMenu, { Divider, MenuItem } from './context-menu';
import { links } from '../../data/resume';
import * as storage from '../../lib/storage';

function reset() {
    storage.clear();
    window.location.reload();
}

export default function DefaultMenu({ position }) {
    return (
        <ContextMenu id="default-menu" label="Links" position={position}>
            <MenuItem href={links.linkedin}>
                <span className="ml-5">🙋‍♂️</span> <span className="ml-2">Follow on <strong>Linkedin</strong></span>
            </MenuItem>
            <MenuItem href={links.github}>
                <span className="ml-5">🤝</span> <span className="ml-2">Follow on <strong>Github</strong></span>
            </MenuItem>
            <MenuItem href={`mailto:${links.email}`}>
                <span className="ml-5">📥</span> <span className="ml-2">Contact Me</span>
            </MenuItem>
            <Divider />
            <MenuItem onClick={reset}>
                <span className="ml-5">🧹</span> <span className="ml-2">Reset Ubuntu</span>
            </MenuItem>
        </ContextMenu>
    );
}
