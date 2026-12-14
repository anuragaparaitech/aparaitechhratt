import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dirsToClean = [
  path.resolve(__dirname, '../dist'),
  path.resolve(__dirname, '../android/app/src/main/assets/public')
]

for (const dir of dirsToClean) {
  if (!fs.existsSync(dir)) continue
  for (const file of fs.readdirSync(dir)) {
    if (file.toLowerCase().endsWith('.apk')) {
      const target = path.join(dir, file)
      fs.unlinkSync(target)
      console.log(`Removed nested APK before Android sync: ${target}`)
    }
  }
}
