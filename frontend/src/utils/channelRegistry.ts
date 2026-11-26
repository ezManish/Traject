export interface RegisteredChannel {
  id: string;
  title: string;
  handle: string;
  category: string;
  platform: 'telegram' | 'web' | 'x';
}

export const KNOWN_TELEGRAM_CHANNELS: Record<string, RegisteredChannel> = {
  '1317428262': {
    id: '1317428262',
    title: 'BBC News (World)',
    handle: '@bbcworld',
    category: 'News Syndicate',
    platform: 'telegram',
  },
  '1241816060': {
    id: '1241816060',
    title: 'BNO News',
    handle: '@bnonews',
    category: 'Breaking News',
    platform: 'telegram',
  },
  '2117353956': {
    id: '2117353956',
    title: 'Geopolitics Watch',
    handle: '@geopolitics_watch',
    category: 'Regional Monitor',
    platform: 'telegram',
  },
  '2126482678': {
    id: '2126482678',
    title: 'Ministry of Defence India 🇮🇳',
    handle: '@mod_india',
    category: 'Official State',
    platform: 'telegram',
  },
  '1633659700': {
    id: '1633659700',
    title: 'OSINTdefender',
    handle: '@osintdefender',
    category: 'Open Source Intelligence',
    platform: 'telegram',
  },
  '1011047399': {
    id: '1011047399',
    title: 'Reuters: World',
    handle: '@reutersworld',
    category: 'Global Wire',
    platform: 'telegram',
  },
  '1323386230': {
    id: '1323386230',
    title: 'Cyber Threat Intelligence',
    handle: '@cyberthreatintel',
    category: 'Cyber Defense',
    platform: 'telegram',
  },
  '1129491012': {
    id: '1129491012',
    title: 'CVE Notify',
    handle: '@cvenotify',
    category: 'Security Advisories',
    platform: 'telegram',
  },
  '1597138777': {
    id: '1597138777',
    title: 'Cyber Detective',
    handle: '@cyberdetective',
    category: 'OSINT & Cyber',
    platform: 'telegram',
  },
  '1007109764': {
    id: '1007109764',
    title: 'Liveuamap',
    handle: '@liveuamap',
    category: 'Conflict Mapping',
    platform: 'telegram',
  },
  '1888348357': {
    id: '1888348357',
    title: 'Major Madhan Kumar MMK',
    handle: '@majormadhankumar',
    category: 'Defense Analyst',
    platform: 'telegram',
  },
  '1009650918': {
    id: '1009650918',
    title: 'The Hacker News',
    handle: '@thehackernews',
    category: 'Infosec Media',
    platform: 'telegram',
  },
  '1625429257': {
    id: '1625429257',
    title: 'Global News Monitor',
    handle: '@globalnewsmonitor',
    category: 'Global Wire',
    platform: 'telegram',
  },
  '1554189930': {
    id: '1554189930',
    title: 'Kashmir Intel Wire',
    handle: '@kashmir_intel',
    category: 'Regional Broadcast',
    platform: 'telegram',
  },
  '2580964205': {
    id: '2580964205',
    title: 'Assam Rifles Brief',
    handle: '@assamrifles_brief',
    category: 'Security Feed',
    platform: 'telegram',
  },
  '1950487092': {
    id: '1950487092',
    title: 'Middle East & Global Wire',
    handle: '@meglobalwire',
    category: 'Syndication Feed',
    platform: 'telegram',
  },
  '2572679327': {
    id: '2572679327',
    title: 'Subcontinent Geopolitics',
    handle: '@subcontinent_geo',
    category: 'Strategic Analysis',
    platform: 'telegram',
  },
  '1964457167': {
    id: '1964457167',
    title: 'Defense Dispatch',
    handle: '@defensedispatch',
    category: 'Tactical Feed',
    platform: 'telegram',
  },
  '1659203053': {
    id: '1659203053',
    title: 'The Kyiv Independent',
    handle: '@KyivIndependent_official',
    category: 'Conflict & World News',
    platform: 'telegram',
  },
  '1291324441': {
    id: '1291324441',
    title: 'Mint Business News',
    handle: '@livemint',
    category: 'Markets & Economy',
    platform: 'telegram',
  },
  '1133363979': {
    id: '1133363979',
    title: 'Hindustan Times',
    handle: '@hindustantimes',
    category: 'General News',
    platform: 'telegram',
  },
  '1097988869': {
    id: '1097988869',
    title: 'Bitcoin.com News',
    handle: '@www_Bitcoin_com',
    category: 'Crypto & Finance',
    platform: 'telegram',
  },
  '1026239413': {
    id: '1026239413',
    title: 'Linuxgram',
    handle: '@linuxgram',
    category: 'Tech & Systems',
    platform: 'telegram',
  },
  '2897476578': {
    id: '2897476578',
    title: 'Al Jazeera English',
    handle: '@AJENews_Official',
    category: 'Global Broadcast',
    platform: 'telegram',
  },
  '1433580056': {
    id: '1433580056',
    title: 'Indian Stock News Channel',
    handle: '@stocknews_live',
    category: 'Markets & Economy',
    platform: 'telegram',
  },
  '1020923877': {
    id: '1020923877',
    title: 'Hacker News',
    handle: '@hacker_news_feed',
    category: 'Tech & Security',
    platform: 'telegram',
  },
  '1261284679': {
    id: '1261284679',
    title: 'The Indian Express',
    handle: '@indianexpress',
    category: 'General News',
    platform: 'telegram',
  },
  '1802807592': {
    id: '1802807592',
    title: 'The Jerusalem Post',
    handle: '@The_Jerusalem_Post',
    category: 'Regional Coverage',
    platform: 'telegram',
  },
  '1452037375': {
    id: '1452037375',
    title: 'Insider Paper',
    handle: '@insiderpaper',
    category: 'Breaking News',
    platform: 'telegram',
  },
  '1577155529': {
    id: '1577155529',
    title: 'FRANCE 24 English',
    handle: '@France24_en',
    category: 'Global Broadcast',
    platform: 'telegram',
  },
  '1397113649': {
    id: '1397113649',
    title: 'CyberSecurity News Feeds',
    handle: '@cyber_security_feed',
    category: 'Cyber Threat Intel',
    platform: 'telegram',
  },
  '1252754045': {
    id: '1252754045',
    title: 'World News [Breaking News]',
    handle: '@worldnews',
    category: 'Breaking News',
    platform: 'telegram',
  },
  '1309924870': {
    id: '1309924870',
    title: 'Computer Science & Programming',
    handle: '@computer_science_and_programming',
    category: 'Tech & Systems',
    platform: 'telegram',
  },
  '1094744974': {
    id: '1094744974',
    title: 'BleepingComputer',
    handle: '@BleepingComputer',
    category: 'Cyber Threat Intel',
    platform: 'telegram',
  },
  '1283201591': {
    id: '1283201591',
    title: 'Kyiv Post',
    handle: '@Kyivpost_official',
    category: 'Conflict & World News',
    platform: 'telegram',
  },
  '2006131201': {
    id: '2006131201',
    title: 'BRICS News',
    handle: '@bricsnews',
    category: 'Geopolitics',
    platform: 'telegram',
  },
  '1508539275': {
    id: '1508539275',
    title: 'FRANCE 24',
    handle: '@France24_fr',
    category: 'Global Broadcast',
    platform: 'telegram',
  },
  '1894359082': {
    id: '1894359082',
    title: 'Middle East Eye',
    handle: '@MiddleEastEye_TG',
    category: 'Regional Coverage',
    platform: 'telegram',
  },
  '1277327948': {
    id: '1277327948',
    title: 'CryptoWorldNews',
    handle: '@CryptoWorldNews',
    category: 'Crypto & Finance',
    platform: 'telegram',
  },
  '1815926656': {
    id: '1815926656',
    title: 'Daily Writeups',
    handle: '@Daily_Writeups',
    category: 'Cyber Threat Intel',
    platform: 'telegram',
  },
  '1208759979': {
    id: '1208759979',
    title: 'TRT World',
    handle: '@trtworld',
    category: 'Global Broadcast',
    platform: 'telegram',
  },
  '1021110757': {
    id: '1021110757',
    title: 'Cisco Channel',
    handle: '@Cisco',
    category: 'Tech & Security',
    platform: 'telegram',
  },
  '1179270258': {
    id: '1179270258',
    title: 'Disclose.tv',
    handle: '@disclosetv',
    category: 'Breaking News',
    platform: 'telegram',
  },
  '1330148120': {
    id: '1330148120',
    title: 'The Financial Express',
    handle: '@TheFinancialExpressOnline',
    category: 'Markets & Economy',
    platform: 'telegram',
  },
  '1395859122': {
    id: '1395859122',
    title: 'CNA',
    handle: '@cnalatest',
    category: 'Global Broadcast',
    platform: 'telegram',
  },
  '1213817086': {
    id: '1213817086',
    title: 'Moneycontrol',
    handle: '@moneycontrolcom',
    category: 'Markets & Economy',
    platform: 'telegram',
  },
  '1767038528': {
    id: '1767038528',
    title: 'Firstpost',
    handle: '@firstpostin',
    category: 'General News',
    platform: 'telegram',
  },
  '1345563500': {
    id: '1345563500',
    title: 'Business Standard Official',
    handle: '@bsindiaofficial',
    category: 'Markets & Economy',
    platform: 'telegram',
  },
  '1096581370': {
    id: '1096581370',
    title: 'BusinessLine',
    handle: '@HinduBusinessLine',
    category: 'Markets & Economy',
    platform: 'telegram',
  },
  '1374600389': {
    id: '1374600389',
    title: 'The Hindu',
    handle: '@THnewsupdates',
    category: 'General News',
    platform: 'telegram',
  },
  '1239146675': {
    id: '1239146675',
    title: 'CNBCTV18.com',
    handle: '@cnbc_tv18',
    category: 'Markets & Economy',
    platform: 'telegram',
  },
  '1269284387': {
    id: '1269284387',
    title: 'Indian Startup News',
    handle: '@indianstartupnewsofficial',
    category: 'Markets & Economy',
    platform: 'telegram',
  },
  '1411852291': {
    id: '1411852291',
    title: 'The Moscow Times (EN)',
    handle: '@moscowtimes_en',
    category: 'Conflict & World News',
    platform: 'telegram',
  },
  '1218611061': {
    id: '1218611061',
    title: 'PIB India',
    handle: '@pibindiaenglish',
    category: 'Official Dispatch',
    platform: 'telegram',
  },
  '1158793129': {
    id: '1158793129',
    title: 'CISO as a Service',
    handle: '@CISOasaService',
    category: 'Cyber Threat Intel',
    platform: 'telegram',
  },
  '1139345084': {
    id: '1139345084',
    title: 'Machine Learning World',
    handle: '@ml_world',
    category: 'Tech & Systems',
    platform: 'telegram',
  },
  '1131189982': {
    id: '1131189982',
    title: 'Data Science',
    handle: '@datascienceiot',
    category: 'Tech & Systems',
    platform: 'telegram',
  },
  '1632967511': {
    id: '1632967511',
    title: 'The Daily Stats',
    handle: '@thedailystats',
    category: 'General News',
    platform: 'telegram',
  },
  '1640086866': {
    id: '1640086866',
    title: 'The Guardian',
    handle: '@guardian',
    category: 'Global Broadcast',
    platform: 'telegram',
  },
};

export function resolveChannelInfo(rawId: string): RegisteredChannel {
  const cleanId = rawId.trim().replace(/^telegram:/, '').replace(/^@/, '');
  if (KNOWN_TELEGRAM_CHANNELS[cleanId]) {
    return KNOWN_TELEGRAM_CHANNELS[cleanId];
  }

  // Handle domain entities (e.g. "domain:bbc.com" or "bbc.com")
  if (cleanId.startsWith('domain:') || cleanId.includes('.')) {
    const domain = cleanId.replace('domain:', '');
    return {
      id: cleanId,
      title: domain.charAt(0).toUpperCase() + domain.slice(1),
      handle: domain,
      category: 'Web Source / Domain',
      platform: 'web',
    };
  }

  // Handle hashtag entities
  if (cleanId.startsWith('hashtag:') || cleanId.startsWith('#')) {
    const tag = cleanId.replace('hashtag:', '#');
    return {
      id: cleanId,
      title: tag,
      handle: tag,
      category: 'Hashtag Campaign',
      platform: 'x',
    };
  }

  // Fallback for numeric or custom channel identifier
  return {
    id: cleanId,
    title: `Feed @${cleanId.slice(0, 10)}`,
    handle: `@${cleanId}`,
    category: 'Broadcaster Feed',
    platform: 'telegram',
  };
}

/**
 * Resolves the exact direct Telegram URL for a message from its canonical ID and optional metadata.
 * 
 * Priority resolution:
 * 1. Direct `telegram_url` already present in metadata
 * 2. Public handle in metadata (`author_username`) + message ID
 * 3. Registered channel handle from KNOWN_TELEGRAM_CHANNELS + message ID
 * 4. Deep link format: `https://t.me/c/{clean_chat_id}/{message_id}`
 */
export function resolveTelegramMessageUrl(
  canonicalId?: string,
  metadata?: Record<string, unknown>
): string | null {
  // 1. Direct telegram_url in metadata
  if (
    metadata?.telegram_url &&
    typeof metadata.telegram_url === 'string' &&
    metadata.telegram_url.startsWith('http')
  ) {
    return metadata.telegram_url;
  }

  // 2. Extract from canonical_id or raw ID
  const rawId = (canonicalId || (metadata?.canonical_id as string) || '').trim();
  const cleanId = rawId.replace(/^message:/, '');
  const parts = cleanId.split(':');

  if (parts.length >= 3 && parts[0] === 'telegram') {
    const chatId = parts[1];
    const messageId = parts[2];

    // Check author_username in metadata
    if (metadata?.author_username && typeof metadata.author_username === 'string') {
      const handle = metadata.author_username.replace(/^@/, '').trim();
      if (handle) {
        return `https://t.me/${handle}/${messageId}`;
      }
    }

    // Check known channel registry
    const channelInfo = resolveChannelInfo(chatId);
    if (
      channelInfo &&
      channelInfo.handle &&
      channelInfo.handle.startsWith('@') &&
      !channelInfo.title.startsWith('Feed @')
    ) {
      const handle = channelInfo.handle.replace(/^@/, '').trim();
      if (handle) {
        return `https://t.me/${handle}/${messageId}`;
      }
    }

    // Fallback to internal/supergroup link
    const cleanChat = chatId.replace(/^-100/, '').replace(/^-/, '').trim();
    if (cleanChat && messageId) {
      return `https://t.me/c/${cleanChat}/${messageId}`;
    }
  }

  return null;
}

/**
 * Resolves the direct Telegram URL for a channel/source.
 */
export function resolveTelegramChannelUrl(
  channelId?: string,
  metadata?: Record<string, unknown>
): string | null {
  if (
    metadata?.telegram_url &&
    typeof metadata.telegram_url === 'string' &&
    metadata.telegram_url.startsWith('http')
  ) {
    return metadata.telegram_url;
  }

  const rawId = (channelId || (metadata?.author_id as string) || '').trim();
  const cleanId = rawId.replace(/^channel:/, '').replace(/^telegram:/, '');

  if (metadata?.author_username && typeof metadata.author_username === 'string') {
    const handle = metadata.author_username.replace(/^@/, '').trim();
    if (handle) return `https://t.me/${handle}`;
  }

  const channelInfo = resolveChannelInfo(cleanId);
  if (
    channelInfo &&
    channelInfo.handle &&
    channelInfo.handle.startsWith('@') &&
    !channelInfo.title.startsWith('Feed @')
  ) {
    const handle = channelInfo.handle.replace(/^@/, '').trim();
    if (handle) return `https://t.me/${handle}`;
  }

  const cleanChat = cleanId.replace(/^-100/, '').replace(/^-/, '').trim();
  if (cleanChat && /^\d+$/.test(cleanChat)) {
    return `https://t.me/c/${cleanChat}`;
  }

  return null;
}

