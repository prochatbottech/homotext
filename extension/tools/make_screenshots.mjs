// Снятие скриншотов попапа расширения для листинга в Chrome Web Store.
// Запуск:  node extension/tools/make_screenshots.mjs
//
// Почему не через --load-extension: фирменный Chrome 136+ игнорирует этот флаг,
// а скачивать отдельную сборку Chromium (~150 МБ) ради скриншотов не нужно.
// Мы открываем ровно тот же popup.html (+ popup.js) как обычную страницу и
// подставляем минимальную заглушку chrome.* API. Разметка, стили и логика —
// настоящие, отличается только источник данных.
//
// Требуется установленный Google Chrome (channel: "chrome") либо сборка
// Playwright. Пакет playwright берётся из кэша npx, чтобы не добавлять
// зависимость в проект.
//
// Результат: store/raw/popup-*.png (их композитит make_screenshots_1280.py)

import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { createRequire } from "node:module"

const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"))
const EXT = path.resolve(HERE, "..")
const OUT = path.resolve(EXT, "..", "store", "raw")

function resolvePlaywright() {
  const require = createRequire(import.meta.url)
  try {
    return require("playwright")
  } catch {}

  const cache = path.join(os.homedir(), "AppData", "Local", "npm-cache", "_npx")
  if (!fs.existsSync(cache)) {
    throw new Error(
      `playwright не найден. Выполните:  npx playwright --version  (создаст кэш)\nИскали в ${cache}`
    )
  }
  const candidates = []
  for (const dir of fs.readdirSync(cache)) {
    const p = path.join(cache, dir, "node_modules", "playwright", "package.json")
    if (fs.existsSync(p)) {
      candidates.push({
        dir: path.join(cache, dir, "node_modules"),
        version: JSON.parse(fs.readFileSync(p, "utf8")).version,
      })
    }
  }
  if (!candidates.length) throw new Error(`playwright не найден в кэше npx: ${cache}`)

  candidates.sort((a, b) => {
    const alpha = (v) => (v.includes("-") ? 1 : 0)
    if (alpha(a.version) !== alpha(b.version)) return alpha(a.version) - alpha(b.version)
    return b.version.localeCompare(a.version, undefined, { numeric: true })
  })
  const picked = candidates[0]
  console.log(`playwright ${picked.version} из кэша npx`)
  return createRequire(path.join(picked.dir, "index.js"))("playwright")
}

const DEMO_USER = {
  email: "demo@homotext.ru",
  first_name: "Демо",
  tokens_balance: 12480,
  avatar_url: "",
}

const DEMO_INPUT =
  "In today's fast-paced digital landscape, leveraging AI-powered solutions is a game-changer for unlocking your full potential and driving meaningful results."

const DEMO_RESULT =
  "Сегодня всё меняется быстро. Искусственный интеллект давно перестал быть просто модным словом — он реально помогает работать лучше и быстрее."

// Заглушка chrome.* — только те методы, которые реально вызывает popup.js.
const CHROME_SHIM = `
(() => {
  const store = {};
  const local = {
    get: async (key) => (key == null ? { ...store } : { [key]: store[key] }),
    set: async (obj) => { Object.assign(store, obj); return undefined },
    remove: async (key) => { delete store[key] },
  };
  globalThis.chrome = {
    runtime: { id: "homotextscreenshotplaceholder", onMessage: { addListener() {} } },
    windows: { create() {} },
    storage: { local, onChanged: { addListener() {} } },
  };
})();
`

async function main() {
  const { chromium } = resolvePlaywright()
  fs.mkdirSync(OUT, { recursive: true })

  const browser = await chromium.launch({ channel: "chrome", headless: true })
  try {
    const page = await browser.newPage({
      viewport: { width: 360, height: 620 },
      deviceScaleFactor: 2,
      colorScheme: "light",
    })
    await page.addInitScript(CHROME_SHIM)
    // file:// — чтобы относительные пути к popup.js разрешались как в пакете.
    await page.goto(pathToFileURL(path.join(EXT, "popup.html")).href)

    const shot = async (name) => {
      await page.waitForTimeout(250)
      await page.screenshot({ path: path.join(OUT, `${name}.png`) })
      console.log(`${name}.png`)
    }

    // 1. Экран входа — реальное состояние при отсутствии токена.
    await page.waitForFunction(() => !document.getElementById("authScreen").classList.contains("hidden"))
    await shot("popup-auth")

    // 2. Главный экран. showMain — глобальная функция popup.js, поэтому
    //    состояние подставляем напрямую, не дёргая бэкенд.
    await page.evaluate((u) => window.showMain(u), DEMO_USER)
    await shot("popup-main")

    // 3. Экран с результатом очеловечивания — та же разметка, демо-текст.
    await page.evaluate(
      ({ input, result }) => {
        document.getElementById("input").value = input
        document.getElementById("result").textContent = result
        document.getElementById("stats").textContent =
          "Изменений: 7 | Токенов: 312 | Баланс токенов: 12 480"
        document.getElementById("resultBlock").classList.remove("hidden")
      },
      { input: DEMO_INPUT, result: DEMO_RESULT }
    )
    await shot("popup-result")

    // 4. Тёмная тема — включаем системную, как это происходит у пользователя
    //    с тёмным оформлением ОС (расширение следует prefers-color-scheme).
    await page.emulateMedia({ colorScheme: "dark" })
    await page.waitForTimeout(250)
    await shot("popup-result-dark")
  } finally {
    await browser.close()
  }
  console.log("OK")
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
