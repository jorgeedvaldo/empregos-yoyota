import React, { useEffect } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import Animated, {
    Easing,
    interpolate,
    useAnimatedProps,
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { LOGO_HEIGHT, LOGO_LETTERS, LOGO_WIDTH } from '../constants/logo';
import { COLORS } from '../constants/theme';

const START_DELAY = 100;
const DRAW_DURATION = 1200;
const HOLD_DURATION = 300;
const FADE_DURATION = 250;

// Parte da animação que cada letra ocupa; as restantes começam em sequência.
const LETTER_SPAN = 0.45;

const AnimatedPath = Animated.createAnimatedComponent(Path);

const Letter = ({ letter, index, progress }) => {
    const start = (index / (LOGO_LETTERS.length - 1)) * (1 - LETTER_SPAN);

    const animatedProps = useAnimatedProps(() => {
        const local = interpolate(progress.value, [start, start + LETTER_SPAN], [0, 1], 'clamp');
        return {
            strokeDashoffset: letter.length * (1 - Math.min(local / 0.75, 1)),
            strokeOpacity: local > 0 ? 1 - interpolate(local, [0.75, 1], [0, 1], 'clamp') : 0,
            fillOpacity: interpolate(local, [0.55, 1], [0, 1], 'clamp'),
        };
    });

    return (
        <AnimatedPath
            d={letter.d}
            fill={COLORS.white}
            stroke={COLORS.white}
            strokeWidth={1.2}
            strokeDasharray={[letter.length, letter.length]}
            animatedProps={animatedProps}
        />
    );
};

// Fica por cima do app: as vagas carregam enquanto as letras se formam.
const AnimatedSplash = ({ onFinish }) => {
    const { width } = useWindowDimensions();
    const progress = useSharedValue(0);
    const opacity = useSharedValue(1);
    const logoWidth = Math.min(width * 0.62, 300);

    useEffect(() => {
        const fadeStart = START_DELAY + DRAW_DURATION + HOLD_DURATION;
        progress.value = withDelay(
            START_DELAY,
            withTiming(1, { duration: DRAW_DURATION, easing: Easing.linear })
        );
        opacity.value = withDelay(fadeStart, withTiming(0, { duration: FADE_DURATION }));
        // Um temporizador garante que o app nunca fica preso neste ecrã.
        const timer = setTimeout(onFinish, fadeStart + FADE_DURATION);
        return () => clearTimeout(timer);
    }, [onFinish, opacity, progress]);

    const containerStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

    return (
        <Animated.View
            style={[StyleSheet.absoluteFill, styles.container, containerStyle]}
            accessible
            accessibilityLabel="Empregos Yoyota"
        >
            <Svg
                width={logoWidth}
                height={(logoWidth * LOGO_HEIGHT) / LOGO_WIDTH}
                viewBox={`-2 -2 ${LOGO_WIDTH + 4} ${LOGO_HEIGHT + 4}`}
            >
                {LOGO_LETTERS.map((letter, index) => (
                    <Letter key={index} letter={letter} index={index} progress={progress} />
                ))}
            </Svg>
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: COLORS.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
});

export default AnimatedSplash;
