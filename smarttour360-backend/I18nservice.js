/**
 * Internationalization (i18n) Service
 * Multi-language support for SmartTour360
 * 
 * Supported Languages:
 * - English (en)
 * - Spanish (es)
 * - French (fr)
 * - German (de)
 * - Chinese (zh)
 * - Japanese (ja)
 * - Hindi (hi)
 * - Arabic (ar)
 */

const translations = {
  en: {
    safety: {
      flags: {
        green: 'Safe/Low Risk',
        yellow: 'Moderate Risk',
        red: 'High Risk'
      },
      explanations: {
        green: '✓ SAFE: Optimal conditions for travel. {factors}. Safe to proceed.',
        yellow: '⚠️ CAUTION: This route is flagged YELLOW due to {reasons}. Proceed with awareness and preparation.',
        red: '⚠️ WARNING: This route is flagged RED due to {reasons}. We strongly recommend alternative routes or postponing travel.'
      },
      factors: {
        weather: 'Weather is {description}',
        crime: 'no recent crime incidents',
        crime_some: 'low crime rate ({count} minor incidents)',
        historical: 'good historical safety record',
        historical_improving: 'safety improving over time',
        eco_score: '{score}% sustainability score'
      },
      recommendations: {
        weather_severe: 'Monitor weather updates before departure',
        weather_postpone: 'Consider postponing travel until conditions improve',
        crime_avoid_night: 'Avoid traveling alone, especially at night',
        crime_secure: 'Keep valuables secured and stay in well-lit areas',
        eco_alternative: 'Consider eco-friendly transport alternatives',
        eco_switch: 'Consider switching to train or bus for better sustainability',
        pricing_alternative: 'Consider booking for a different date to save money',
        pricing_lock: 'Lock in this rate before prices increase',
        enjoy: 'Enjoy your trip and travel responsibly'
      }
    },
    sustainability: {
      levels: {
        high: 'Excellent eco-friendly choice!',
        moderate: 'Moderate environmental impact',
        low: 'Consider greener alternatives'
      },
      metrics: {
        carbon_high: 'High',
        carbon_low: 'Low',
        impact_positive: 'Positive',
        impact_neutral: 'Neutral'
      }
    },
    pricing: {
      fairness: {
        excellent: 'Great price - below average',
        fair: 'Price is within normal range',
        elevated: 'Price is moderately above average',
        unfair: 'Price is significantly above normal range'
      },
      alerts: {
        surge: '⚠️ PRICE ALERT: Current price is {deviation}% higher than average. Consider alternative dates or transport.',
        elevated: '💰 Elevated pricing detected ({deviation}% above average). You may find better rates on different dates.',
        deal: '✓ Good deal! Price is {deviation}% below average.'
      }
    },
    crowd: {
      levels: {
        low: 'Low crowd levels',
        moderate: 'Moderate crowd levels',
        high: 'High crowd levels',
        extreme: 'Extreme overcrowding'
      },
      alerts: {
        extreme: '⚠️ EXTREME CROWDING: Area is severely overcrowded. Consider alternative locations.',
        high: '⚠️ HIGH CROWD LEVELS: Area is busy. Expect delays and crowding.'
      }
    },
    errors: {
      safety_check_failed: 'Failed to perform safety analysis',
      database_error: 'Database connection error',
      api_error: 'External API error'
    }
  },
  
  es: {
    safety: {
      flags: {
        green: 'Seguro/Riesgo Bajo',
        yellow: 'Riesgo Moderado',
        red: 'Riesgo Alto'
      },
      explanations: {
        green: '✓ SEGURO: Condiciones óptimas para viajar. {factors}. Seguro para proceder.',
        yellow: '⚠️ PRECAUCIÓN: Esta ruta está marcada en AMARILLO debido a {reasons}. Proceda con conciencia y preparación.',
        red: '⚠️ ADVERTENCIA: Esta ruta está marcada en ROJO debido a {reasons}. Recomendamos encarecidamente rutas alternativas o posponer el viaje.'
      }
    },
    sustainability: {
      levels: {
        high: '¡Excelente opción ecológica!',
        moderate: 'Impacto ambiental moderado',
        low: 'Considere alternativas más ecológicas'
      }
    }
  },
  
  fr: {
    safety: {
      flags: {
        green: 'Sûr/Risque Faible',
        yellow: 'Risque Modéré',
        red: 'Risque Élevé'
      },
      explanations: {
        green: '✓ SÛR: Conditions optimales pour voyager. {factors}. Sûr de procéder.',
        yellow: '⚠️ ATTENTION: Cet itinéraire est signalé en JAUNE en raison de {reasons}. Procédez avec prudence et préparation.',
        red: '⚠️ AVERTISSEMENT: Cet itinéraire est signalé en ROUGE en raison de {reasons}. Nous recommandons vivement des itinéraires alternatifs ou de reporter le voyage.'
      }
    }
  },
  
  de: {
    safety: {
      flags: {
        green: 'Sicher/Geringes Risiko',
        yellow: 'Mittleres Risiko',
        red: 'Hohes Risiko'
      },
      explanations: {
        green: '✓ SICHER: Optimale Bedingungen zum Reisen. {factors}. Sicher fortzufahren.',
        yellow: '⚠️ VORSICHT: Diese Route ist GELB gekennzeichnet aufgrund von {reasons}. Fahren Sie mit Bewusstsein und Vorbereitung fort.',
        red: '⚠️ WARNUNG: Diese Route ist ROT gekennzeichnet aufgrund von {reasons}. Wir empfehlen dringend alternative Routen oder eine Verschiebung der Reise.'
      }
    }
  },
  
  zh: {
    safety: {
      flags: {
        green: '安全/低风险',
        yellow: '中等风险',
        red: '高风险'
      },
      explanations: {
        green: '✓ 安全：旅行条件最佳。{factors}。可以安全前往。',
        yellow: '⚠️ 注意：由于{reasons}，此路线被标记为黄色。请谨慎准备后前往。',
        red: '⚠️ 警告：由于{reasons}，此路线被标记为红色。我们强烈建议选择替代路线或推迟旅行。'
      }
    }
  },
  
  ja: {
    safety: {
      flags: {
        green: '安全/低リスク',
        yellow: '中程度のリスク',
        red: '高リスク'
      },
      explanations: {
        green: '✓ 安全：旅行に最適な条件です。{factors}。安全に進むことができます。',
        yellow: '⚠️ 注意：{reasons}のため、このルートは黄色でフラグ付けされています。注意と準備を持って進んでください。',
        red: '⚠️ 警告：{reasons}のため、このルートは赤色でフラグ付けされています。代替ルートを使用するか、旅行を延期することを強くお勧めします。'
      }
    }
  },
  
  hi: {
    safety: {
      flags: {
        green: 'सुरक्षित/कम जोखिम',
        yellow: 'मध्यम जोखिम',
        red: 'उच्च जोखिम'
      },
      explanations: {
        green: '✓ सुरक्षित: यात्रा के लिए इष्टतम स्थितियाँ। {factors}। आगे बढ़ना सुरक्षित है।',
        yellow: '⚠️ सावधानी: {reasons} के कारण यह मार्ग पीले रंग में चिह्नित है। जागरूकता और तैयारी के साथ आगे बढ़ें।',
        red: '⚠️ चेतावनी: {reasons} के कारण यह मार्ग लाल रंग में चिह्नित है। हम वैकल्पिक मार्ग या यात्रा स्थगित करने की दृढ़ता से सिफारिश करते हैं।'
      }
    }
  },
  
  ar: {
    safety: {
      flags: {
        green: 'آمن/خطر منخفض',
        yellow: 'خطر متوسط',
        red: 'خطر عالي'
      },
      explanations: {
        green: '✓ آمن: ظروف مثالية للسفر. {factors}. آمن للمتابعة.',
        yellow: '⚠️ تحذير: تم وضع علامة صفراء على هذا المسار بسبب {reasons}. تابع بوعي وتحضير.',
        red: '⚠️ تحذير: تم وضع علامة حمراء على هذا المسار بسبب {reasons}. نوصي بشدة بمسارات بديلة أو تأجيل السفر.'
      }
    }
  }
};

/**
 * Get translation for a key
 * @param {string} lang - Language code (e.g., 'en', 'es', 'fr')
 * @param {string} key - Translation key (e.g., 'safety.flags.green')
 * @param {object} params - Parameters for interpolation
 * @returns {string} Translated text
 */
const translate = (lang, key, params = {}) => {
  const keys = key.split('.');
  let translation = translations[lang] || translations['en'];
  
  // Navigate to the translation
  for (const k of keys) {
    translation = translation[k];
    if (!translation) {
      // Fallback to English
      translation = translations['en'];
      for (const k2 of keys) {
        translation = translation[k2];
        if (!translation) return key; // Return key if not found
      }
      break;
    }
  }
  
  // Interpolate parameters
  if (typeof translation === 'string' && params) {
    Object.keys(params).forEach(param => {
      translation = translation.replace(`{${param}}`, params[param]);
    });
  }
  
  return translation;
};

/**
 * Get user's preferred language from request
 */
const detectLanguage = (req) => {
  // Priority: 1. Query param, 2. Header, 3. Default
  return req.query.lang || 
         req.headers['accept-language']?.split(',')[0]?.split('-')[0] || 
         'en';
};

/**
 * Translate safety explanation
 */
const translateSafetyExplanation = (lang, flag, reasons, factors) => {
  const key = `safety.explanations.${flag.toLowerCase()}`;
  return translate(lang, key, { reasons, factors });
};

/**
 * Get all supported languages
 */
const getSupportedLanguages = () => {
  return [
    { code: 'en', name: 'English', native: 'English' },
    { code: 'es', name: 'Spanish', native: 'Español' },
    { code: 'fr', name: 'French', native: 'Français' },
    { code: 'de', name: 'German', native: 'Deutsch' },
    { code: 'zh', name: 'Chinese', native: '中文' },
    { code: 'ja', name: 'Japanese', native: '日本語' },
    { code: 'hi', name: 'Hindi', native: 'हिन्दी' },
    { code: 'ar', name: 'Arabic', native: 'العربية' }
  ];
};

module.exports = {
  translate,
  detectLanguage,
  translateSafetyExplanation,
  getSupportedLanguages,
  translations
};