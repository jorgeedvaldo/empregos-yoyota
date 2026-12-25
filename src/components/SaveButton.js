import React from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { Heart } from 'lucide-react-native';
import { useSavedJobs } from '../context/SavedJobsContext';
import { COLORS } from '../constants/theme';

const SaveButton = ({ job, size = 22, color = COLORS.textLight }) => {
    const { isSaved, toggleSaved } = useSavedJobs();
    const saved = isSaved(job.id);

    return (
        <TouchableOpacity
            onPress={() => toggleSaved(job)}
            style={styles.button}
            accessibilityRole="button"
            accessibilityLabel={saved ? 'Remover das vagas guardadas' : 'Guardar vaga'}
        >
            <Heart size={size} color={saved ? COLORS.accent : color} fill={saved ? COLORS.accent : 'none'} />
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    button: {
        padding: 8,
    },
});

export default SaveButton;
