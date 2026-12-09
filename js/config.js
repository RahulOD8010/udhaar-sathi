(function (global) {
  'use strict';

  const UdhaarSathi = global.UdhaarSathi || (global.UdhaarSathi = {});

  /**
   * Browser-safe Supabase configuration.
   * Replace the two placeholders below with your Project URL and Publishable key
   * from Supabase Dashboard -> Project Settings -> API.
   * NEVER place a secret or service_role key in browser code.
   */
  const config = {
    SUPABASE_URL: 'https://nqaoifwqlvjqxtqtyruw.supabase.co',
    SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_gMUAixsa1QYHeuxe4B1rfw_gXgWv8bP',
    isSupabaseConfigured() {
      return Boolean(
        this.SUPABASE_URL &&
        this.SUPABASE_PUBLISHABLE_KEY &&
        this.SUPABASE_URL.startsWith('https://') &&
        !this.SUPABASE_URL.includes('YOUR_PROJECT_REF') &&
        !this.SUPABASE_PUBLISHABLE_KEY.includes('YOUR_SUPABASE_PUBLISHABLE_KEY')
      );
    },
  };

  UdhaarSathi.config = config;
})(window);
