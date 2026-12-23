/* Adaptado para StormFleet. */
import { generatedEnvironment } from './environment.generated';

export const environment = {
  production: false,
  supabaseUrl: generatedEnvironment.supabaseUrl,
  supabaseAnonKey: generatedEnvironment.supabaseAnonKey,
  locationIqToken: generatedEnvironment.locationIqToken,
  demoMode: generatedEnvironment.demoMode
};
