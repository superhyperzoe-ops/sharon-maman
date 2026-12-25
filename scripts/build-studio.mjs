import { spawnSync } from 'node:child_process'
import { cpSync, rmSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'

const root = process.cwd()
const studio = resolve(root, 'studio')
const output = resolve(root, 'public/administration')
const preview = process.env.VERCEL_ENV === 'preview'
const env = {
  ...process.env,
  SANITY_STUDIO_PROJECT_ID: process.env.SANITY_PROJECT_ID || 'wgz2ctrz',
  SANITY_STUDIO_DATASET: process.env.SANITY_DATASET || (preview ? 'test' : 'production'),
  SANITY_STUDIO_BASEPATH: '/administration',
  SANITY_STUDIO_SETUP: preview ? 'true' : 'false',
}
function run(args) {
  const result = spawnSync('npm', args, { cwd: studio, env, stdio: 'inherit' })
  if (result.status !== 0) throw new Error('Échec de la construction du Studio.')
}
if (!existsSync(resolve(studio,'node_modules/.bin/sanity'))) run(['ci','--no-audit','--no-fund'])
run(['run','build','--','--yes'])
rmSync(output, {recursive:true,force:true})
cpSync(resolve(studio,'dist'),output,{recursive:true})
