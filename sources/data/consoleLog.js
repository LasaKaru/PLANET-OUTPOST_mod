import * as THREE from 'three/webgpu'

const text = `
██████╗ ██╗      █████╗ ███╗   ██╗███████╗████████╗
██╔══██╗██║     ██╔══██╗████╗  ██║██╔════╝╚══██╔══╝
██████╔╝██║     ███████║██╔██╗ ██║█████╗     ██║
██╔═══╝ ██║     ██╔══██║██║╚██╗██║██╔══╝     ██║
██║     ███████╗██║  ██║██║ ╚████║███████╗   ██║
╚═╝     ╚══════╝╚═╝  ╚═╝╚═╝  ╚═══╝╚══════╝   ╚═╝

 ██████╗ ██╗   ██╗████████╗██████╗  ██████╗ ███████╗████████╗
██╔═══██╗██║   ██║╚══██╔══╝██╔══██╗██╔═══██╗██╔════╝╚══██╔══╝
██║   ██║██║   ██║   ██║   ██████╔╝██║   ██║███████╗   ██║
██║   ██║██║   ██║   ██║   ██╔═══╝ ██║   ██║╚════██║   ██║
╚██████╔╝╚██████╔╝   ██║   ██║     ╚██████╔╝███████║   ██║
 ╚═════╝  ╚═════╝    ╚═╝   ╚═╝      ╚═════╝ ╚══════╝   ╚═╝

╔═ Intro ═══════════════╗
║ Welcome to Planet Outpost, you sneaky developer!
║ An open-world alien survival game by HelaO2 Studio: rovers, drones, resources and one stubborn colonist.
╚═══════════════════════╝

╔═ Credits ═════════════╗
║ Built on open-source foundations under the MIT license.
║ Full attribution ships with the source in license.md.
╚═══════════════════════╝

╔═ Debug ═══════════════╗
║ You can access the debug mode by adding #debug at the end of the URL and reloading.
║ Press [V] to toggle the free camera.
╚═══════════════════════╝

╔═ Three.js ════════════╗
║ Three.js is the library rendering this 3D world (release: ${THREE.REVISION})
║ https://threejs.org/
║ Created by mr.doob and hundreds of awesome contributors, including Sunag whose TSL
║ work enables both WebGL and WebGPU rendering in this game.
╚═══════════════════════╝

╔═ Musics ══════════════╗
║ Soundtrack by Kounine (https://linktr.ee/Kounine), released under CC0.
╚═══════════════════════╝

╔═ Some more links ═════╗
║ Rapier (Physics library)  ⇒ https://rapier.rs/
║ Howler.js (Audio library) ⇒ https://howlerjs.com/
║ Amatic SC (Fonts)         ⇒ https://fonts.google.com/specimen/Amatic+SC
║ Nunito (Fonts).           ⇒ https://fonts.google.com/specimen/Nunito?query=Nunito
╚═══════════════════════╝
`
let finalText = ''
let finalStyles = []
const stylesSet = {
    letter: 'color: #ffffff; font: 400 1em monospace;',
    pipe: 'color: #2de6c4; font: 400 1em monospace;',
}
let currentStyle = null
for(let i = 0; i < text.length; i++)
{
    const char = text[i]

    const style = char.match(/[╔║═╗╚╝╔╝]/) ? 'pipe' : 'letter'
    if(style !== currentStyle)
    {
        currentStyle = style
        finalText += '%c'

        finalStyles.push(stylesSet[currentStyle])
    }
    finalText += char
}

export default [finalText, ...finalStyles]
