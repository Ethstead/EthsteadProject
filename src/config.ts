import brand from '../brand.json'

/** Everything about the project that is a fact and not code. Empty values are never shown as if they existed. */
export const SITE = {
  /** The name is written in brand.json, and nowhere else. */
  name: brand.name,
  /** The name as part of a file name. */
  slug: brand.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
  /** Full addresses. */
  links: { x: 'https://x.com/Ethstead', telegram: '', github: 'https://github.com/Ethstead/EthsteadProject' },
  /**
   * Project ID from dashboard.reown.com. It is meant to be public, so it may stay in the code.
   * While it is empty, the site explains how to open it inside Robinhood Wallet instead of showing a code to scan.
   */
  walletConnect: '',
}
