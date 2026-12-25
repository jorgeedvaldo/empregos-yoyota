import React from 'react';
import { FlatList, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ArrowLeft, Heart } from 'lucide-react-native';
import { StatusBar } from 'expo-status-bar';
import { COLORS, SIZES } from '../constants/theme';
import JobCard from '../components/JobCard';
import { useSavedJobs } from '../context/SavedJobsContext';

const SavedJobsScreen = ({ navigation }) => {
    const { savedJobs } = useSavedJobs();

    return (
        <View style={styles.container}>
            <StatusBar style="light" />
            <View style={styles.header}>
                <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    style={styles.backButton}
                    accessibilityRole="button"
                    accessibilityLabel="Voltar"
                >
                    <ArrowLeft size={24} color={COLORS.white} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Vagas Guardadas</Text>
                <View style={styles.headerSpacer} />
            </View>
            <FlatList
                data={savedJobs}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                    <JobCard job={item} onPress={(job) => navigation.navigate('JobDetails', { job })} />
                )}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Heart size={48} color={COLORS.textLight} />
                        <Text style={styles.emptyText}>
                            Ainda não guardou nenhuma vaga. Toque no coração de uma vaga para a encontrar aqui, mesmo sem internet.
                        </Text>
                    </View>
                }
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: Platform.OS === 'android' ? 50 : 60,
        paddingHorizontal: SIZES.medium,
        paddingBottom: SIZES.medium,
        backgroundColor: COLORS.primary,
    },
    headerTitle: {
        fontSize: SIZES.large,
        fontWeight: 'bold',
        color: COLORS.white,
    },
    backButton: {
        padding: 8,
    },
    headerSpacer: {
        width: 40,
    },
    listContent: {
        paddingTop: SIZES.medium,
        paddingBottom: SIZES.xxLarge * 2,
    },
    emptyContainer: {
        alignItems: 'center',
        marginTop: SIZES.xxLarge * 2,
        paddingHorizontal: SIZES.xxLarge,
    },
    emptyText: {
        color: COLORS.textLight,
        fontSize: SIZES.medium,
        lineHeight: 24,
        textAlign: 'center',
        marginTop: SIZES.medium,
    },
});

export default SavedJobsScreen;
