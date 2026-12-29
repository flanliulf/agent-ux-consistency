import { main } from './support.mjs'
import { validate, resultCode } from './visual-comparison.mjs'

await main(async args => {
  const {scope,scenarioId,revision,status} = await validate(args)
  console.log(JSON.stringify({scope,scenarioId,revision,consistent:true,status}))
  resultCode({status})
})
