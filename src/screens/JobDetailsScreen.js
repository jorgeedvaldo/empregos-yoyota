import React, { useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Linking,
    Image,
    Alert,
    Share,
    Platform,
    useWindowDimensions
} from 'react-native';
import { COLORS, SIZES } from '../constants/theme';
import { MapPin, Clock, Share2, ArrowLeft, ExternalLink, Mail, MessageCircle, Phone } from 'lucide-react-native';
import RenderHtml from 'react-native-render-html';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import SaveButton from '../components/SaveButton';
import { parseContact } from '../utils/contact';
import { getCategoryLabel, getPhotoSource, getTimeAgo } from '../utils/job';
import { stripDuplicateTitle } from '../utils/text';

const APPLY_OPTIONS = {
    email: { label: 'Candidatar-se por Email', Icon: Mail },
    whatsapp: { label: 'Candidatar-se por WhatsApp', Icon: MessageCircle },
    phone: { label: 'Ligar para se Candidatar', Icon: Phone },
    link: { label: 'Candidatar-se Agora', Icon: ExternalLink },
};

const JobDetailsScreen = ({ route, navigation }) => {
    const { job } = route.params;
    const { width } = useWindowDimensions();
    const contact = parseContact(job.email_or_link);
    const { label: applyLabel, Icon: ApplyIcon } = APPLY_OPTIONS[contact?.type ?? 'link'];
    const descriptionSource = useMemo(
        () => ({ html: stripDuplicateTitle(job.description, job.title) }),
        [job.description, job.title]
    );

    const showContact = () => {
        Alert.alert(
            'Como se candidatar',
            job.email_or_link
                ? `Não foi possível abrir o contacto automaticamente. Use este contacto: ${job.email_or_link}`
                : 'Esta vaga não tem contacto direto. Veja as instruções na descrição.'
        );
    };

    const handleApply = async () => {
        if (!contact) {
            showContact();
            return;
        }
        try {
            await Linking.openURL(contact.url);
        } catch (error) {
            showContact();
        }
    };

    const handleShare = async () => {
        try {
            await Share.share({
                message: `Confira esta oportunidade: ${job.title} na ${job.company}. Saiba mais: https://ao.empregosyoyota.net/empregos/${job.slug}`,
            });
        } catch (error) {
            console.error(error.message);
        }
    };

    const tagsStyles = {
        p: {
            fontSize: 15,
            color: COLORS.text,
            lineHeight: 24,
            marginBottom: SIZES.small,
        },
        h2: {
            fontSize: 18,
            fontWeight: 'bold',
            color: COLORS.text,
            marginTop: SIZES.medium,
            marginBottom: SIZES.small,
        },
        h3: {
            fontSize: 16,
            fontWeight: 'bold',
            color: COLORS.text,
            marginTop: SIZES.small,
            marginBottom: SIZES.small,
        },
        li: {
            fontSize: 15,
            color: COLORS.text,
            marginBottom: 4,
        },
        a: {
            color: COLORS.accent, // Use accent color for links
            textDecorationLine: 'underline',
        }
    };

    const insets = useSafeAreaInsets();

    return (
        <View style={styles.container}>
            <StatusBar style="light" />

            {/* Dark Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconButton} accessibilityRole="button" accessibilityLabel="Voltar">
                    <ArrowLeft size={24} color={COLORS.white} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, styles.detailsTitle]}>Detalhes</Text>
                <View style={styles.headerActions}>
                    <SaveButton job={job} size={24} color={COLORS.white} />
                    <TouchableOpacity onPress={handleShare} style={styles.iconButton} accessibilityRole="button" accessibilityLabel="Partilhar vaga">
                        <Share2 size={24} color={COLORS.white} />
                    </TouchableOpacity>
                </View>
            </View>

            <ScrollView contentContainerStyle={{ paddingBottom: 110 + insets.bottom }} showsVerticalScrollIndicator={false}>
                {/* Job Header Info */}
                <View style={styles.jobHeader}>
                    <Image source={getPhotoSource(job.photo)} style={styles.logo} resizeMode="cover" />
                    <Text style={styles.title}>{job.title}</Text>
                    <Text style={styles.company}>{job.company}</Text>

                    <View style={styles.metaContainer}>
                        <View style={styles.metaItem}>
                            <MapPin size={16} color={COLORS.textLight} />
                            <Text style={styles.metaText}>{job.province}</Text>
                        </View>
                        <View style={styles.metaItem}>
                            <Clock size={16} color={COLORS.textLight} />
                            <Text style={styles.metaText}>{getTimeAgo(job.created_at)}</Text>
                        </View>
                    </View>

                    <View style={styles.categories}>
                        {job.categories && job.categories.map((cat) => (
                            <View key={cat.id} style={styles.badge}>
                                <Text style={styles.badgeText}>{getCategoryLabel(cat.name)}</Text>
                            </View>
                        ))}
                    </View>
                </View>

                <View style={styles.divider} />

                {/* Description */}
                <View style={styles.descriptionContainer}>
                    <Text style={styles.sectionTitle}>Descrição da Vaga</Text>
                    <RenderHtml
                        contentWidth={width - SIZES.large * 2}
                        source={descriptionSource}
                        tagsStyles={tagsStyles}
                        baseStyle={{ color: COLORS.text }}
                    />
                </View>
            </ScrollView>

            {/* Footer Action */}
            <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, SIZES.large) }]}>
                <TouchableOpacity style={styles.applyButton} onPress={handleApply}>
                    <Text style={styles.applyButtonText}>{applyLabel}</Text>
                    <ApplyIcon size={20} color={COLORS.white} style={{ marginLeft: SIZES.small }} />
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
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: Platform.OS === 'android' ? 50 : 60,
        paddingHorizontal: SIZES.medium,
        paddingBottom: SIZES.medium,
        backgroundColor: '#000000', // Dark header
    },
    headerTitle: {
        fontSize: SIZES.large,
        fontWeight: 'bold',
        color: COLORS.white,
    },
    detailsTitle: {
        flex: 1,
        marginLeft: SIZES.base,
    },
    headerActions: {
        flexDirection: 'row',
    },
    iconButton: {
        padding: 8,
    },
    jobHeader: {
        alignItems: 'center',
        padding: SIZES.large,
        backgroundColor: COLORS.white,
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 3,
        marginBottom: SIZES.medium,
    },
    logo: {
        width: 80,
        height: 80,
        borderRadius: 20,
        marginBottom: SIZES.medium,
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: COLORS.lightGray,
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
        color: COLORS.text,
        textAlign: 'center',
        marginBottom: 8,
    },
    company: {
        fontSize: 16,
        color: COLORS.textLight,
        marginBottom: SIZES.medium,
    },
    metaContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginBottom: SIZES.medium,
    },
    metaItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: SIZES.small,
    },
    metaText: {
        marginLeft: 4,
        color: COLORS.textLight,
        fontSize: 14,
    },
    categories: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
    },
    badge: {
        backgroundColor: COLORS.background,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
        margin: 4,
    },
    badgeText: {
        fontSize: 12,
        color: COLORS.mediumGray,
        fontWeight: '500',
    },
    divider: {
        height: 1,
        backgroundColor: COLORS.lightGray,
        marginHorizontal: SIZES.large,
        opacity: 0.5,
    },
    descriptionContainer: {
        padding: SIZES.large,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: SIZES.medium,
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: COLORS.white,
        padding: SIZES.large,
        borderTopWidth: 1,
        borderTopColor: COLORS.lightGray,
    },
    applyButton: {
        backgroundColor: COLORS.primary, // Black
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
        borderRadius: 16,
    },
    applyButtonText: {
        color: COLORS.white,
        fontSize: 16,
        fontWeight: 'bold',
    },
});

export default JobDetailsScreen;
