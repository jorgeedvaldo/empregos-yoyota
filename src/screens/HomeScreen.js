import React, { useState, useCallback, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TextInput,
    RefreshControl,
    TouchableOpacity,
    ScrollView,
    Keyboard,
    Platform,
    Alert,
    BackHandler
} from 'react-native';
import { CATEGORIES } from '../constants/categories';
import { COLORS, SIZES } from '../constants/theme';
import useJobs from '../hooks/useJobs';
import JobCard from '../components/JobCard';
import JobListFooter from '../components/JobListFooter';
import { getCategoryLabel } from '../utils/job';
import { Search, MapPin, LogOut, Info } from 'lucide-react-native';
import { StatusBar } from 'expo-status-bar';

const ALL_CATEGORIES = "Todos";
const CATEGORY_OPTIONS = [ALL_CATEGORIES, ...CATEGORIES];

const HomeHeader = ({
    searchQuery,
    setSearchQuery,
    locationQuery,
    setLocationQuery,
    handleSearch,
    selectedCategory,
    setSelectedCategory,
    navigation,
    handleExit,
    showOfflineNotice,
    total
}) => (
    <View>
        {/* Dark Header Background */}
        <View style={styles.darkHeader}>
            <View style={styles.topBar}>
                <View>
                    <Text style={styles.greeting}>Olá, Bem-vindo 👋</Text>
                    <Text style={styles.headerTitle}>Encontre o seu{'\n'}emprego ideal</Text>
                </View>
                <View style={{ flexDirection: 'row' }}>
                    <TouchableOpacity
                        style={styles.iconButton}
                        onPress={() => navigation.navigate('About')}
                        accessibilityRole="button"
                        accessibilityLabel="Sobre nós"
                    >
                        <Info size={24} color={COLORS.white} />
                    </TouchableOpacity>
                    {Platform.OS === 'android' && (
                        <TouchableOpacity
                            style={styles.iconButton}
                            onPress={handleExit}
                            accessibilityRole="button"
                            accessibilityLabel="Sair do aplicativo"
                        >
                            <LogOut size={24} color={COLORS.white} />
                        </TouchableOpacity>
                    )}
                </View>
            </View>
        </View>

        {/* Floating Search Box */}
        <View style={styles.floatingSearchContainer}>
            <View style={styles.inputRow}>
                <Search size={20} color={COLORS.textLight} />
                <TextInput
                    style={styles.input}
                    placeholder="Pesquisar cargo..."
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    onSubmitEditing={handleSearch}
                    returnKeyType="search"
                    placeholderTextColor={COLORS.textLight}
                />
            </View>
            <View style={styles.divider} />
            <View style={styles.inputRow}>
                <MapPin size={20} color={COLORS.textLight} />
                <TextInput
                    style={styles.input}
                    placeholder="Localização..."
                    value={locationQuery}
                    onChangeText={setLocationQuery}
                    onSubmitEditing={handleSearch}
                    returnKeyType="search"
                    placeholderTextColor={COLORS.textLight}
                />
            </View>

            <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
                <Text style={styles.searchButtonText}>Pesquisar Vaga</Text>
            </TouchableOpacity>
        </View>

        {/* Categories */}
        <View style={styles.categoriesContainer}>
            <Text style={styles.sectionTitle}>Categorias</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoriesContent}>
                {CATEGORY_OPTIONS.map((cat, index) => (
                    <TouchableOpacity
                        key={index}
                        style={[
                            styles.categoryChip,
                            selectedCategory === cat && styles.categoryChipSelected
                        ]}
                        onPress={() => setSelectedCategory(cat)}
                    >
                        <Text style={[
                            styles.categoryText,
                            selectedCategory === cat && styles.categoryTextSelected
                        ]}>
                            {getCategoryLabel(cat)}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </View>

        <View style={styles.listHeader}>
            <Text style={styles.sectionTitle}>
                {total === null ? 'Vagas disponíveis' : `Vagas encontradas (${total})`}
            </Text>
            {showOfflineNotice && (
                <Text style={styles.offlineNotice}>Sem ligação ao servidor. A mostrar as últimas vagas guardadas.</Text>
            )}
        </View>
    </View>
);

const HomeScreen = ({ navigation }) => {
    // Filters
    const [searchQuery, setSearchQuery] = useState('');
    const [locationQuery, setLocationQuery] = useState('');
    const [appliedSearchQuery, setAppliedSearchQuery] = useState('');
    const [appliedLocationQuery, setAppliedLocationQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState(ALL_CATEGORIES);

    const handleSearch = () => {
        Keyboard.dismiss();
        setAppliedSearchQuery(searchQuery);
        setAppliedLocationQuery(locationQuery);
    };

    // Apagar o texto repõe logo a lista, sem ser preciso tocar em "Pesquisar Vaga".
    const changeSearchQuery = (text) => {
        setSearchQuery(text);
        if (!text) setAppliedSearchQuery('');
    };

    const changeLocationQuery = (text) => {
        setLocationQuery(text);
        if (!text) setAppliedLocationQuery('');
    };

    const categories = useMemo(
        () => (selectedCategory === ALL_CATEGORIES ? [] : [selectedCategory]),
        [selectedCategory]
    );
    const list = useJobs({
        search: appliedSearchQuery.trim(),
        location: appliedLocationQuery.trim(),
        categories,
    });
    const { jobs, refreshing, error, hasMore, total, isScanning, isOffline, loadMore, refresh } = list;

    const onEndReached = () => {
        if (hasMore && !error && !isScanning) loadMore();
    };

    const openJob = useCallback((job) => navigation.navigate('JobDetails', { job }), [navigation]);

    const handleExit = () => {
        Alert.alert(
            "Sair do Aplicativo",
            "Tem a certeza que deseja sair?",
            [
                {
                    text: "Cancelar",
                    style: "cancel"
                },
                {
                    text: "Sair",
                    onPress: () => BackHandler.exitApp()
                }
            ]
        );
    };

    return (
        <View style={styles.container}>
            <StatusBar style="light" />
            <FlatList
                data={jobs}
                renderItem={({ item }) => <JobCard job={item} onPress={openJob} />}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.listContent}
                keyboardShouldPersistTaps="handled"
                ListHeaderComponent={
                    <HomeHeader
                        searchQuery={searchQuery}
                        setSearchQuery={changeSearchQuery}
                        locationQuery={locationQuery}
                        setLocationQuery={changeLocationQuery}
                        handleSearch={handleSearch}
                        selectedCategory={selectedCategory}
                        setSelectedCategory={setSelectedCategory}
                        navigation={navigation}
                        handleExit={handleExit}
                        showOfflineNotice={isOffline}
                        total={total}
                    />
                }
                onEndReached={onEndReached}
                onEndReachedThreshold={0.5}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[COLORS.primary]} tintColor={COLORS.white} />
                }
                ListFooterComponent={<JobListFooter list={list} />}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    darkHeader: {
        backgroundColor: '#000000', // Black header
        paddingTop: Platform.OS === 'android' ? 50 : 60,
        paddingHorizontal: SIZES.medium,
        paddingBottom: 80, // Space for floating box
        borderBottomLeftRadius: 0,
        borderBottomRightRadius: 0,
    },
    topBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    greeting: {
        color: COLORS.gray,
        fontSize: SIZES.font,
        marginBottom: SIZES.base,
    },
    headerTitle: {
        color: COLORS.white,
        fontSize: 28,
        fontWeight: 'bold',
        lineHeight: 36,
    },
    iconButton: {
        padding: 8,
    },
    floatingSearchContainer: {
        backgroundColor: COLORS.white,
        marginHorizontal: SIZES.medium,
        marginTop: -60, // Overlap
        borderRadius: SIZES.medium,
        padding: SIZES.medium,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 5,
    },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: SIZES.small,
    },
    input: {
        flex: 1,
        marginLeft: SIZES.small,
        fontSize: SIZES.medium,
        color: COLORS.text,
    },
    divider: {
        height: 1,
        backgroundColor: COLORS.lightGray,
        marginVertical: 4,
    },
    searchButton: {
        backgroundColor: COLORS.primary,
        borderRadius: SIZES.small,
        paddingVertical: SIZES.medium,
        alignItems: 'center',
        marginTop: SIZES.small,
    },
    searchButtonText: {
        color: COLORS.white,
        fontWeight: 'bold',
        fontSize: SIZES.medium,
    },
    categoriesContainer: {
        marginTop: SIZES.large,
    },
    categoriesContent: {
        marginTop: SIZES.small,
        paddingHorizontal: SIZES.medium,
    },
    categoryChip: {
        paddingHorizontal: SIZES.medium,
        paddingVertical: 8,
        backgroundColor: COLORS.white,
        borderRadius: 8,
        marginRight: SIZES.small,
        borderWidth: 1,
        borderColor: COLORS.lightGray,
    },
    categoryChipSelected: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    categoryText: {
        fontSize: SIZES.font,
        color: COLORS.textLight,
    },
    categoryTextSelected: {
        color: COLORS.white,
        fontWeight: '600',
    },
    listHeader: {
        marginTop: SIZES.large,
        marginBottom: SIZES.small,
    },
    offlineNotice: {
        color: COLORS.textLight,
        fontSize: SIZES.font,
        marginTop: 4,
        marginHorizontal: SIZES.medium,
    },
    sectionTitle: {
        fontSize: SIZES.large,
        fontWeight: 'bold',
        color: COLORS.text,
        marginLeft: SIZES.medium,
    },
    listContent: {
        paddingBottom: SIZES.xxLarge,
    },
});

export default HomeScreen;
