import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TextInput,
    ActivityIndicator,
    RefreshControl,
    TouchableOpacity,
    ScrollView,
    Keyboard,
    Platform,
    Alert,
    BackHandler
} from 'react-native';
import { COLORS, SIZES } from '../constants/theme';
import { fetchJobs } from '../api/jobs';
import JobCard from '../components/JobCard';
import { getCategoryLabel } from '../utils/job';
import { matchesSearch } from '../utils/text';
import { STORAGE_KEYS, readJson, writeJson } from '../utils/storage';
import { Search, MapPin, LogOut, Info, Heart, WifiOff } from 'lucide-react-native';
import { StatusBar } from 'expo-status-bar';

const ALL_CATEGORIES = "Todos";

// Nomes tal como o servidor os envia, incluindo os erros (ver getCategoryLabel).
const CATEGORIES = [
    ALL_CATEGORIES,
    "Admininistração e Gestão", "Administrativo e Secretariado", "Agropecuária e Pesca",
    "Alimentação e Nutrição", "Ambiente", "Arquitectura", "Atendimento ao Cliente",
    "Auditoria", "Aviação", "Banca e Seguros", "Beleza", "Comercial", "Comunicação Social",
    "Concurso Público", "Construção Civil", "Consultoria", "Contabilidade", "Costura",
    "Cozinha", "Culinária", "Design", "Desportos", "Economia", "Educação e Ensino",
    "Electricidade", "Engenharia", "Estágio", "Estética", "Farmácia", "Finanças",
    "Fotografia e Vídeo", "Freelancer", "Hotelaria e Turismo", "Informática e Tecnologias",
    "Jurídico", "Línguas", "Logística", "Marketing Digital", "Marketing e Publicidade",
    "Mecánica", "Medicina", "Petrolífero", "Recursos Humanos", "Transportes"
];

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
    showOfflineNotice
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
                        onPress={() => navigation.navigate('SavedJobs')}
                        accessibilityRole="button"
                        accessibilityLabel="Vagas guardadas"
                    >
                        <Heart size={24} color={COLORS.white} />
                    </TouchableOpacity>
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
                {CATEGORIES.map((cat, index) => (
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
            <Text style={styles.sectionTitle}>Vagas disponíveis</Text>
            {showOfflineNotice && (
                <Text style={styles.offlineNotice}>Sem ligação ao servidor. A mostrar as últimas vagas guardadas.</Text>
            )}
        </View>
    </View>
);

const mergeJobs = (current, incoming) => {
    const ids = new Set(current.map((job) => job.id));
    return [...current, ...incoming.filter((job) => !ids.has(job.id))];
};

const HomeScreen = ({ navigation }) => {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState(null);
    const [hasMore, setHasMore] = useState(true);
    const page = useRef(0);
    // Só o pedido mais recente pode alterar a lista.
    const requestId = useRef(0);
    const busy = useRef(false);

    // Filters
    const [searchQuery, setSearchQuery] = useState('');
    const [locationQuery, setLocationQuery] = useState('');
    const [appliedSearchQuery, setAppliedSearchQuery] = useState('');
    const [appliedLocationQuery, setAppliedLocationQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState(ALL_CATEGORIES);

    const loadJobs = useCallback(async (pageNum) => {
        const id = ++requestId.current;
        busy.current = true;
        setLoading(true);
        setError(null);
        try {
            const result = await fetchJobs(pageNum);
            if (id !== requestId.current) return;
            page.current = pageNum;
            setHasMore(result.hasMore);
            if (pageNum === 1) {
                setJobs(result.jobs);
                writeJson(STORAGE_KEYS.jobs, result.jobs)
                    .catch((err) => console.warn('Não foi possível guardar as vagas', err));
            } else {
                setJobs((current) => mergeJobs(current, result.jobs));
            }
        } catch (err) {
            if (id !== requestId.current) return;
            setError('Não foi possível conectar ao servidor. Verifique a sua internet.');
        } finally {
            if (id === requestId.current) {
                busy.current = false;
                setLoading(false);
                setRefreshing(false);
            }
        }
    }, []);

    useEffect(() => {
        // Mostra logo as últimas vagas guardadas, enquanto o servidor não responde.
        readJson(STORAGE_KEYS.jobs)
            .then((stored) => {
                if (page.current === 0 && Array.isArray(stored)) setJobs(stored);
            })
            .catch((err) => console.warn('Não foi possível ler as vagas guardadas', err));
        loadJobs(1);
    }, [loadJobs]);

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

    const search = appliedSearchQuery.trim();
    const location = appliedLocationQuery.trim();
    const isFiltering = Boolean(search || location || selectedCategory !== ALL_CATEGORIES);

    const filteredJobs = useMemo(() => jobs.filter((job) =>
        matchesSearch(`${job.title} ${job.company}`, search) &&
        matchesSearch(job.province, location) &&
        (selectedCategory === ALL_CATEGORIES || job.categories?.some((cat) => cat.name === selectedCategory))
    ), [jobs, search, location, selectedCategory]);

    const onRefresh = () => {
        setRefreshing(true);
        loadJobs(1);
    };

    const loadNextPage = () => {
        if (!busy.current) loadJobs(page.current + 1);
    };

    // Com filtros, a lista pode ser curta e carregaria páginas sem parar:
    // nesse caso é a pessoa que decide procurar em mais vagas.
    const onEndReached = () => {
        if (hasMore && !error && !isFiltering) loadNextPage();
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

    const renderFooter = () => {
        if (loading) {
            return refreshing ? null : <ActivityIndicator size="large" color={COLORS.primary} style={styles.loader} />;
        }
        if (error) {
            return (
                <View style={styles.message}>
                    <WifiOff size={jobs.length ? 28 : 48} color={COLORS.textLight} />
                    <Text style={styles.messageText}>{error}</Text>
                    <TouchableOpacity style={styles.messageButton} onPress={loadNextPage}>
                        <Text style={styles.messageButtonText}>Tentar Novamente</Text>
                    </TouchableOpacity>
                </View>
            );
        }
        if (isFiltering && hasMore) {
            return (
                <View style={styles.message}>
                    <Text style={styles.messageText}>
                        {filteredJobs.length === 0 ? 'Nenhuma vaga encontrada' : 'Pesquisa feita'} nas {jobs.length} vagas mais recentes.
                    </Text>
                    <TouchableOpacity style={styles.messageButton} onPress={loadNextPage}>
                        <Text style={styles.messageButtonText}>Procurar em mais vagas</Text>
                    </TouchableOpacity>
                </View>
            );
        }
        if (filteredJobs.length === 0) {
            return (
                <View style={styles.message}>
                    <Text style={styles.messageText}>Nenhuma vaga encontrada.</Text>
                </View>
            );
        }
        return null;
    };

    // Sem internet, avisa no topo que a lista pode estar desatualizada.
    const showOfflineNotice = Boolean(error) && page.current === 0 && jobs.length > 0;

    return (
        <View style={styles.container}>
            <StatusBar style="light" />
            <FlatList
                data={filteredJobs}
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
                        showOfflineNotice={showOfflineNotice}
                    />
                }
                onEndReached={onEndReached}
                onEndReachedThreshold={0.5}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} tintColor={COLORS.white} />
                }
                ListFooterComponent={renderFooter()}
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
    loader: {
        marginVertical: SIZES.medium,
    },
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

export default HomeScreen;
