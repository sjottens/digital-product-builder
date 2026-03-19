import LiquidEther from "./LiquidEther";

export default function LiquidEtherBackground() {
	return (
        <div className="absolute inset-0 z-0 h-full w-full overflow-hidden pointer-events-none">
            <LiquidEther
                colors={[ '#000005', '#6694ff', '#fefbfb' ]}
                mouseForce={20}
                cursorSize={100}
                isViscous
                viscous={30}
                iterationsViscous={32}
                iterationsPoisson={32}
                resolution={0.5}
                isBounce={false}
                autoDemo
                autoSpeed={0.5}
                autoIntensity={2.2}
                takeoverDuration={0.25}
                autoResumeDelay={3000}
                autoRampDuration={0.6}
                color0="#000005"
                color1="#6694ff"
                color2="#fefbfb"
            />
        </div>
	);
}
