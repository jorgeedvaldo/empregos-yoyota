import React from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ArrowLeft } from 'lucide-react-native';
import { COLORS, SIZES } from '../constants/theme';

const ScreenHeader = ({ title, onBack, children }) => (
    <View style={styles.header}>
        {onBack && (
            <TouchableOpacity
                onPress={onBack}
                style={styles.backButton}
                accessibilityRole="button"
                accessibilityLabel="Voltar"
            >
                <ArrowLeft size={24} color={COLORS.white} />
            </TouchableOpacity>
        )}
        <Text style={styles.title}>{title}</Text>
        {children}
    </View>
);

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        minHeight: 40 + (Platform.OS === 'android' ? 50 : 60) + SIZES.medium,
        paddingTop: Platform.OS === 'android' ? 50 : 60,
        paddingHorizontal: SIZES.medium,
        paddingBottom: SIZES.medium,
        backgroundColor: COLORS.primary,
    },
    backButton: {
        padding: 8,
        marginLeft: -8,
        marginRight: SIZES.base,
    },
    title: {
        flex: 1,
        fontSize: SIZES.large,
        fontWeight: 'bold',
        color: COLORS.white,
    },
});

export default ScreenHeader;
