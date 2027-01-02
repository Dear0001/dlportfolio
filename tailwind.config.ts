import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";
import tailwindcssAnimate from "tailwindcss-animate";
import scrollbarHide from "tailwind-scrollbar-hide";

export default {
	darkMode: ["class"],
	content: [
		"./src/**/*.{ts,tsx}",
	],
	prefix: "",
	theme: {
		container: {
			center: true,
			padding: '2rem',
			screens: {
				'2xl': '1400px'
			}
		},
		extend: {
			colors: {
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				primary: {
					DEFAULT: 'hsl(var(--primary))',
					foreground: 'hsl(var(--primary-foreground))'
				},
				secondary: {
					DEFAULT: 'hsl(var(--secondary))',
					foreground: 'hsl(var(--secondary-foreground))'
				},
				accent: {
					DEFAULT: 'hsl(var(--accent))',
					foreground: 'hsl(var(--accent-foreground))'
				},
				status: {
					live: 'hsl(var(--status-live))',
					progress: 'hsl(var(--status-progress))',
					done: 'hsl(var(--status-done))'
				},
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))'
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))'
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))'
				},
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))'
				},
				sidebar: {
					DEFAULT: 'hsl(var(--sidebar-background))',
					foreground: 'hsl(var(--sidebar-foreground))',
					primary: 'hsl(var(--sidebar-primary))',
					'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
					accent: 'hsl(var(--sidebar-accent))',
					'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
					border: 'hsl(var(--sidebar-border))',
					ring: 'hsl(var(--sidebar-ring))'
				}
			},
			fontFamily: {
				sans: ['var(--font-inter)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
				// Archivo, a little wider than normal. `.display` in globals.css goes wider still.
				display: [
					['var(--font-archivo)', 'ui-sans-serif', 'sans-serif'],
					{ fontVariationSettings: '"wdth" 110' }
				] as unknown as string[],
				mono: ['var(--font-plex-mono)', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace']
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)'
			},
			transitionTimingFunction: {
				// Fast out, long settle. Same curve as --ease-out-expo in globals.css.
				'out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)'
			},
			keyframes: {
				'accordion-down': {
					from: {
						height: '0'
					},
					to: {
						height: 'var(--radix-accordion-content-height)'
					}
				},
				'accordion-up': {
					from: {
						height: 'var(--radix-accordion-content-height)'
					},
					to: {
						height: '0'
					}
				},
				'overlay-in': { from: { opacity: '0' }, to: { opacity: '1' } },
				'overlay-out': { from: { opacity: '1' }, to: { opacity: '0' } },
				// Individual translate/scale compose with the transform that centres the
				// dialog, so the animation cannot knock it off centre.
				'dialog-in': {
					from: { opacity: '0', translate: '0 14px', scale: '0.97' },
					to: { opacity: '1', translate: '0 0', scale: '1' }
				},
				'dialog-out': {
					from: { opacity: '1', translate: '0 0', scale: '1' },
					to: { opacity: '0', translate: '0 8px', scale: '0.98' }
				}
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out',
				'overlay-in': 'overlay-in 0.2s cubic-bezier(0.16, 1, 0.3, 1) both',
				'overlay-out': 'overlay-out 0.15s ease-in both',
				'dialog-in': 'dialog-in 0.25s cubic-bezier(0.16, 1, 0.3, 1) both',
				'dialog-out': 'dialog-out 0.15s ease-in both'
			}
		}
	},
	plugins: [
		tailwindcssAnimate,
		scrollbarHide,
		// One column with the 3D world behind it: each block makes room for what
		// stands above its words. Without 3D those rooms would only be empty.
		plugin(({ addVariant }) =>
			addVariant('live', '@media (max-width: 1023px) { [data-world-live] & }')
		)
	],
} satisfies Config;
