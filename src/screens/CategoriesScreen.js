import React, { useState } from 'react';
import { Alert, Linking, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Check } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ScreenHeader from '../components/ScreenHeader';
import { CATEGORIES } from '../constants/categories';
import { COLORS, SIZES } from '../constants/theme';
import { usePreferences } from '../context/PreferencesContext';
import { notificationsSupported, requestNotificationPermission } from '../services/notifications';
import { getCategoryLabel } from '../utils/job';

const CategoriesScreen = ({ navigation }) => {
    const { categories, remindersStart, updatePreferences } = usePreferences();
    const insets = useSafeAreaInsets();
    const [selected, setSelected] = useState(categories);
    // Na primeira escolha, o lembrete vem ligado; depois respeita o que foi guardado.
    const [reminders, setReminders] = useState(categories.length === 0 || remindersStart !== null);
    const [saving, setSaving] = useState(false);

    const toggle = (category) => {
        setSelected((current) => current.includes(category)
            ? current.filter((item) => item !== category)
            : [...current, category]);
    };

    const save = async () => {
        setSaving(true);
        const wantsReminders = notificationsSupported && reminders && selected.length > 0;
        const allowed = wantsReminders && await requestNotificationPermission().catch(() => false);
        updatePreferences({
            categories: selected,
            remindersStart: allowed ? remindersStart ?? new Date().toISOString() : null,
        });
        navigation.goBack();
        if (wantsReminders && !allowed) {
            Alert.alert(
                'Notificações desligadas',
                'As suas categorias foram guardadas, mas o telemóvel não permite que o app envie lembretes. Pode autorizar nas definições e voltar a ligar o lembrete.',
                [
                    { text: 'Agora não', style: 'cancel' },
                    { text: 'Abrir definições', onPress: () => Linking.openSettings() },
                ]
            );
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar style="light" />
            <ScreenHeader title="As suas categorias" onBack={() => navigation.goBack()} />
            <ScrollView contentContainerStyle={styles.content}>
                <Text style={styles.intro}>
                    Escolha as áreas que lhe interessam. As vagas dessas categorias aparecem em "Para si".
                </Text>
                <View style={styles.chips}>
                    {CATEGORIES.map((category) => {
                        const isSelected = selected.includes(category);
                        return (
                            <TouchableOpacity
                                key={category}
                                style={[styles.chip, isSelected && styles.chipSelected]}
                                onPress={() => toggle(category)}
                                accessibilityRole="checkbox"
                                aria-checked={isSelected}
                            >
                                {isSelected && <Check size={16} color={COLORS.white} style={styles.check} />}
                                <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                                    {getCategoryLabel(category)}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>
            </ScrollView>
            <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, SIZES.medium) }]}>
                {notificationsSupported && (
                    <View style={styles.reminderRow}>
                        <View style={styles.reminderText}>
                            <Text style={styles.reminderTitle}>Lembrar-me de 2 em 2 dias</Text>
                            <Text style={styles.reminderHint}>Uma notificação às 9h para ver as vagas.</Text>
                        </View>
                        <Switch
                            value={reminders}
                            onValueChange={setReminders}
                            trackColor={{ true: COLORS.accent, false: COLORS.lightGray }}
                            thumbColor={COLORS.white}
                            accessibilityLabel="Lembrar-me de 2 em 2 dias"
                        />
                    </View>
                )}
                <TouchableOpacity
                    style={[styles.saveButton, saving && styles.saveButtonDisabled]}
                    onPress={save}
                    disabled={saving}
                    accessibilityRole="button"
                >
                    <Text style={styles.saveButtonText}>
                        {selected.length > 0 ? `Guardar (${selected.length})` : 'Guardar'}
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    content: {
        padding: SIZES.medium,
    },
    intro: {
        fontSize: SIZES.medium,
        lineHeight: 24,
        color: COLORS.textLight,
        marginBottom: SIZES.medium,
    },
    chips: {
        flexDirection: 'row',
        flexWrap: 'wrap',
    },
    chip: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: SIZES.medium,
        paddingVertical: 10,
        marginRight: SIZES.base,
        marginBottom: SIZES.base,
        backgroundColor: COLORS.white,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.lightGray,
    },
    chipSelected: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    check: {
        marginRight: 6,
    },
    chipText: {
        fontSize: SIZES.font,
        color: COLORS.text,
    },
    chipTextSelected: {
        color: COLORS.white,
        fontWeight: '600',
    },
    footer: {
        backgroundColor: COLORS.white,
        borderTopWidth: 1,
        borderTopColor: COLORS.lightGray,
        padding: SIZES.medium,
    },
    reminderRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: SIZES.medium,
    },
    reminderText: {
        flex: 1,
        marginRight: SIZES.medium,
    },
    reminderTitle: {
        fontSize: SIZES.medium,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    reminderHint: {
        fontSize: SIZES.font,
        color: COLORS.textLight,
        marginTop: 2,
    },
    saveButton: {
        backgroundColor: COLORS.primary,
        borderRadius: 16,
        paddingVertical: 16,
        alignItems: 'center',
    },
    saveButtonDisabled: {
        opacity: 0.6,
    },
    saveButtonText: {
        color: COLORS.white,
        fontSize: SIZES.medium,
        fontWeight: 'bold',
    },
});

export default CategoriesScreen;
