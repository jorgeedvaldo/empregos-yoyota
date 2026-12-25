import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { WifiOff } from 'lucide-react-native';
import { COLORS, SIZES } from '../constants/theme';
import { formatDate } from '../utils/job';

// Fim de uma lista de vagas. "list" é o resultado de useJobs.
const JobListFooter = ({ list }) => {
    const { jobs, scanned, loading, refreshing, error, hasMore, isScanning, loadMore } = list;

    if (loading) {
        if (refreshing) return null;
        return (
            <View style={styles.message}>
                <ActivityIndicator size="large" color={COLORS.primary} />
                {isScanning && scanned.length > 0 && (
                    <Text style={styles.messageText}>
                        A procurar em vagas mais antigas… {scanned.length} analisadas
                    </Text>
                )}
            </View>
        );
    }
    if (error) {
        return (
            <View style={styles.message}>
                <WifiOff size={jobs.length ? 28 : 48} color={COLORS.textLight} />
                <Text style={styles.messageText}>{error}</Text>
                <TouchableOpacity style={styles.messageButton} onPress={loadMore}>
                    <Text style={styles.messageButtonText}>Tentar Novamente</Text>
                </TouchableOpacity>
            </View>
        );
    }
    if (isScanning && hasMore) {
        const oldest = formatDate(scanned[scanned.length - 1]?.created_at);
        return (
            <View style={styles.message}>
                <Text style={styles.messageText}>
                    {jobs.length === 0 ? 'Nenhuma vaga encontrada' : 'Pesquisa feita'} nas {scanned.length} vagas mais recentes{oldest ? `, até ${oldest}` : ''}.
                </Text>
                <TouchableOpacity style={styles.messageButton} onPress={loadMore}>
                    <Text style={styles.messageButtonText}>Procurar em vagas mais antigas</Text>
                </TouchableOpacity>
            </View>
        );
    }
    if (jobs.length === 0) {
        return (
            <View style={styles.message}>
                <Text style={styles.messageText}>Nenhuma vaga encontrada.</Text>
            </View>
        );
    }
    return null;
};

const styles = StyleSheet.create({
    message: {
        alignItems: 'center',
        marginTop: SIZES.large,
        paddingHorizontal: SIZES.extraLarge,
    },
    messageText: {
        color: COLORS.textLight,
        fontSize: SIZES.medium,
        textAlign: 'center',
        marginVertical: SIZES.medium,
    },
    messageButton: {
        backgroundColor: COLORS.primary,
        paddingHorizontal: SIZES.large,
        paddingVertical: SIZES.small,
        borderRadius: SIZES.small,
    },
    messageButtonText: {
        color: COLORS.white,
        fontWeight: 'bold',
        fontSize: SIZES.font,
    }
});

export default JobListFooter;
