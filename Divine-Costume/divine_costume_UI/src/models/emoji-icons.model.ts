export const EMOJI_ICONS = {
    WARNING: 'https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@main/assets/Warning/3D/warning_3d.png',
    TRASH: 'https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@main/assets/Wastebasket/3D/wastebasket_3d.png',
    EXCLAMATION: 'https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@main/assets/Red%20exclamation%20mark/3D/red_exclamation_mark_3d.png',
    ALERT: 'https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@main/assets/Police%20car%20light/3D/police_car_light_3d.png'
};

export const getEmojiHtml = (url: string, size: number = 80) =>
    `<div style="display: flex; align-items: center; justify-content: center; width: 100%; height: 100%;">
     <img src="${url}" style="width: ${size}px; height: ${size}px; object-fit: contain; display: block; margin: auto;">
   </div>`;
