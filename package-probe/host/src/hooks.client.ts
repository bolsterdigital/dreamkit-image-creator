// Mycel configures Zod before route schemas are imported. Its CSP forbids
// Zod's optional Function-based compilation, including its feature probe.
import { z } from 'zod';
z.config({ jitless: true });
