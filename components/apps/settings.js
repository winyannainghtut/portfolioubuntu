import React from 'react';
import { WALLPAPERS, wallpaperName, wallpaperUrl } from '../../lib/wallpapers';

const background = (url) => ({ backgroundImage: `url(${url})`, backgroundSize: "cover", backgroundRepeat: "no-repeat", backgroundPosition: "center center" });

export function Settings({ changeBackgroundImage, currBgImgName }) {
    const current = wallpaperName(currBgImgName);

    return (
        <div className={"w-full h-full overflow-y-auto windowMainScreen select-none bg-ub-cool-grey"}>
            <div aria-hidden="true" data-testid="wallpaper-preview" className=" md:w-2/5 w-2/3 h-1/3 m-auto my-4" style={background(wallpaperUrl(current))}>
            </div>
            <div role="group" aria-label="Wallpaper" className="flex flex-wrap justify-center items-center border-t border-gray-900">
                {Object.entries(WALLPAPERS).map(([name, { url, label }]) => (
                    <button
                        key={name}
                        type="button"
                        aria-label={`Wallpaper: ${label}`}
                        aria-pressed={name === current}
                        onClick={() => changeBackgroundImage?.(name)}
                        className={(name === current ? " border-yellow-700 " : " border-transparent ") + " md:px-28 md:py-20 md:m-4 m-2 px-14 py-10 border-4 border-opacity-80"}
                        style={background(url)}
                    />
                ))}
            </div>
        </div>
    );
}

export default Settings;
