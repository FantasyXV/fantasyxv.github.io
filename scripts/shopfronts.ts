import { build } from 'esbuild'
import { writeFileSync } from 'node:fs'
import { browser } from './chromium'
import { preview } from './preview.mjs'
import { routes, stillsFor } from '../src/tram/lines'
import { harborProjects, mountainProjects } from '../content/studios'
import type * as THREE from 'three'
import type * as tools from '../src/tram/workshop'
import type { districtFor } from '../src/tram/district'
import type { carriage } from '../src/tram/car'

// Make a strip of small, transparent pieces from the railway's actual sets.
// Keeping them separate lets the map turn a corner on narrow screens.
const { url, server } = await preview()
const chrome = await browser()
try {
  const page = await chrome.newPage()
  const bundle = await build({
    stdin: {
      contents: `export * as T from 'three'
   export * from './src/tram/workshop'
   export {districtFor} from './src/tram/district'
   export {carriage} from './src/tram/car'`,
      resolveDir: process.cwd(),
    },
    bundle: true,
    write: false,
    globalName: 'Models',
  })
  await page.goto(url + '/robots.txt')
  await page.setContent('<link rel="stylesheet" href="/site.css">')
  await page.addScriptTag({ content: 'window.__name=(x)=>x;' + bundle.outputFiles[0].text })
  type Models = typeof tools & { T: typeof THREE; districtFor: typeof districtFor; carriage: typeof carriage }
  for (const line of ['harbor', 'mountain'] as const) {
    const names = (line === 'harbor' ? harborProjects : mountainProjects).map((p) => p.id)
    const images = await page.evaluate(
      async ({ line, names, choices }) => {
        const { T, Workshop, districtFor, carriage } = (window as any).Models as Models
        await Promise.all([
          document.fonts.load('bold 36px Manrope'),
          document.fonts.load('bold 36px "TC Pinyin"', '電視機港'),
        ])
        const district = await districtFor(line)
        const renderer = new T.WebGLRenderer({
          alpha: true,
          antialias: true,
          preserveDrawingBuffer: true,
          powerPreference: 'low-power',
        })
        renderer.shadowMap.enabled = true
        renderer.shadowMap.type = T.PCFShadowMap
        const scene = new T.Scene(),
          kit = new Workshop()
        const sun = new T.DirectionalLight(0xffcf8a, 3.16)
        sun.position.set(-4, 8, 3)
        sun.castShadow = true
        sun.shadow.mapSize.setScalar(1536)
        sun.shadow.normalBias = 0.016
        sun.shadow.bias = -0.00013
        const rim = new T.DirectionalLight(line === 'harbor' ? 0x66dbff : 0x9bcfff, 2.38)
        rim.position.set(5, 3, -5)
        const street = new T.PointLight(0xffbc72, 7.5, 6.8, 2)
        street.position.set(0.51, 3.54, 3.31)
        scene.add(sun, rim, street, new T.HemisphereLight(0xb1b9fe, 0xee9e79, 1.175))
        const shots: Record<string, string> = {}
        function render(
          name: string,
          group: THREE.Group,
          h: number,
          center: number,
          yaw: number,
          slope: number,
          span: number,
        ) {
          const width = 448
          renderer.setSize(width, h, false)
          kit.height.value = h
          const camera = new T.PerspectiveCamera(17, width / h, 0.1, 70)
          const d = span / (2 * Math.tan((17 * Math.PI) / 360))
          camera.position.set(
            d * Math.cos(slope) * Math.sin(yaw),
            center + d * Math.sin(slope),
            d * Math.cos(slope) * Math.cos(yaw),
          )
          camera.lookAt(0, center, 0)
          scene.add(group)
          renderer.render(scene, camera)
          if (!renderer.info.render.triangles) throw Error('No geometry at ' + name)
          shots[name] = renderer.domElement.toDataURL('image/webp', 0.879).split(',')[1]
          scene.remove(group)
        }
        for (const [i, { make }] of district.stations.entries()) {
          const group = new T.Group()
          const act = make(kit, group)
          act(choices[i], 1)
          render(names[i], group, 408, 2.21, 0.26, 0.318, 6.05)
        }
        const car = new T.Group()
        kit.build(car, (p) => carriage(p, line), true)
        render('car', car, 344, 0.895, 0.28, 0.115, 2.145)
        renderer.dispose()
        return shots
      },
      { line, names, choices: routes[line].examples },
    )
    for (const [key, body] of Object.entries(images)) {
      const bytes = Buffer.from(body, 'base64')
      if (bytes.subarray(8, 12).toString() !== 'WEBP') throw Error('Expected transparent WebP')
      writeFileSync('public' + stillsFor(line) + 'mini-' + key + '.webp', bytes)
      console.log(key, Math.round(bytes.length / 1024) + ' KiB')
    }
  }
} finally {
  await chrome.close()
  server.close()
}
