import jsonld from 'jsonld'
import axios from '@data-fair/lib-node/axios.js'
import context from './context.ts'

// remote @context URLs are chosen by the catalog content, load them with the lib-node axios
// instance (refuses non public addresses) instead of the default jsonld loader
const documentLoader = async (url: string) => {
  const { data } = await axios.get(url, { headers: { accept: 'application/ld+json, application/json' } })
  return { contextUrl: undefined, documentUrl: url, document: data }
}

// Frame simplifié pour extraire seulement les datasets et leurs informations essentielles
const frame = {
  '@context': context,
  '@type': 'Catalog',
  dataset: {
    '@type': 'Dataset',
    distribution: {
      '@type': 'Distribution'
    }
  }
}

// Ensure that the properties are arrays if they are not already
const ensureArrays = (obj: any, keys: string[]) => {
  for (const key of keys) {
    if (obj[key] && !Array.isArray(obj[key])) {
      obj[key] = [obj[key]]
    }
  }
}

export default async (dcat: any) => {
  dcat = await jsonld.frame(dcat, frame, { documentLoader } as jsonld.Options.Frame) // documentLoader is missing from the Frame options type
  dcat = await jsonld.compact(dcat, context, { documentLoader })

  ensureArrays(dcat, ['dataset'])
  for (const dataset of dcat.dataset || []) {
    ensureArrays(dataset, ['distribution', 'keyword'])
  }

  return dcat
}
