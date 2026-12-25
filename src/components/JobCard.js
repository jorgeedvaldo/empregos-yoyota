import React, { memo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { COLORS, SIZES } from '../constants/theme';
import { MapPin, Clock } from 'lucide-react-native';
import SaveButton from './SaveButton';
import { getCategoryLabel, getPhotoSource, getTimeAgo } from '../utils/job';

const JobCard = ({ job, onPress, isNew = false }) => {
    return (
        <TouchableOpacity style={styles.card} onPress={() => onPress(job)} activeOpacity={0.7}>
            <View style={styles.header}>
                <Image
                    source={getPhotoSource(job.photo)}
                    style={styles.logo}
                    resizeMode="cover"
                />
                <View style={styles.headerContent}>
                    <Text style={styles.title} numberOfLines={2}>{job.title}</Text>
                    <Text style={styles.company} numberOfLines={1}>{job.company}</Text>
                </View>
                <View style={styles.saveButton}>
                    <SaveButton job={job} />
                </View>
            </View>

            <View style={styles.details}>
                <View style={styles.detailItem}>
                    <MapPin size={14} color={COLORS.textLight} />
                    <Text style={styles.detailText} numberOfLines={1}>{job.province}</Text>
                </View>
                <View style={styles.detailItem}>
                    <Clock size={14} color={COLORS.textLight} />
                    <Text style={styles.detailText}>{getTimeAgo(job.created_at)}</Text>
                </View>
            </View>

            <View style={styles.footer}>
                {isNew && (
                    <View style={[styles.badge, styles.newBadge]}>
                        <Text style={[styles.badgeText, styles.newBadgeText]}>Nova</Text>
                    </View>
                )}
                {job.categories && job.categories.slice(0, 2).map((cat) => (
                    <View key={cat.id} style={styles.badge}>
                        <Text style={styles.badgeText}>{getCategoryLabel(cat.name)}</Text>
                    </View>
                ))}
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: COLORS.white,
        borderRadius: 16, // More rounded
        padding: SIZES.medium,
        marginBottom: SIZES.medium,
        marginHorizontal: SIZES.medium, // Add horizontal margin so it's not glued
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 3,
        borderWidth: 0, // Remove border for cleaner look
    },
    header: {
        flexDirection: 'row',
        marginBottom: SIZES.small,
    },
    logo: {
        width: 48,
        height: 48,
        borderRadius: 12,
        backgroundColor: COLORS.gray,
    },
    headerContent: {
        flex: 1,
        marginLeft: SIZES.small,
        justifyContent: 'center',
    },
    saveButton: {
        marginTop: -8,
        marginRight: -8,
    },
    title: {
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: 4,
    },
    company: {
        fontSize: 14,
        color: COLORS.textLight,
    },
    details: {
        flexDirection: 'row',
        marginBottom: SIZES.small,
        flexWrap: 'wrap',
        alignItems: 'center',
    },
    detailItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: SIZES.medium,
        marginBottom: 4,
    },
    detailText: {
        fontSize: 12,
        color: COLORS.textLight,
        marginLeft: 4,
    },
    footer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
    },
    badge: {
        backgroundColor: COLORS.background,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
        marginRight: 8,
        marginBottom: 4,
    },
    newBadge: {
        backgroundColor: COLORS.accent,
    },
    newBadgeText: {
        color: COLORS.secondary,
        fontWeight: 'bold',
    },
    badgeText: {
        fontSize: 10,
        color: COLORS.mediumGray,
        fontWeight: '500',
    },
});

export default memo(JobCard);
