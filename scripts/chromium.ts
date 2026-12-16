import { chromium } from 'playwright-core'
export function browser() {
  const path = process.env.CHROME_PATH
  return chromium.launch({
    ...(path ? { executablePath: path } : { channel: 'chrome' }),
    args: ['--enable-unsafe-swiftshader', '--disable-background-networking'],
  })
}
