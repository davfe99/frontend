import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { schedulerAPI } from '../services/api';

const SchedulerScreen = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const { token } = useAuth();

  useEffect(() => {
    loadScheduledJobs();
  }, []);

  const loadScheduledJobs = async () => {
    try {
      setLoading(true);
      const data = await schedulerAPI.getJobs(token);
      setJobs(data.jobs);
    } catch (error) {
      console.error('Failed to load jobs:', error);
      Alert.alert('Error', 'Failed to load scheduled jobs');
    } finally {
      setLoading(false);
    }
  };

  const toggleJob = async (jobName, enabled) => {
    try {
      if (enabled) {
        await schedulerAPI.enableJob(jobName, token);
        Alert.alert('Success', `Job ${jobName} enabled`);
      } else {
        await schedulerAPI.disableJob(jobName, token);
        Alert.alert('Success', `Job ${jobName} disabled`);
      }
      // Reload jobs to reflect changes
      loadScheduledJobs();
    } catch (error) {
      console.error('Failed to toggle job:', error);
      Alert.alert('Error', 'Failed to update job status');
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading scheduled jobs...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Job Scheduler</Text>
        <Text style={styles.subtitle}>
          Manage automated strategy generation jobs
        </Text>
      </View>

      <View style={styles.jobsList}>
        {jobs.map((job, index) => (
          <View key={index} style={styles.jobCard}>
            <View style={styles.jobHeader}>
              <Text style={styles.jobName}>{job.name}</Text>
              <Switch
                value={job.enabled}
                onValueChange={(value) => toggleJob(job.name, value)}
                trackColor={{ false: '#767577', true: '#81b0ff' }}
                thumbColor={job.enabled ? '#007AFF' : '#f4f3f4'}
              />
            </View>
            <Text style={styles.jobSchedule}>Schedule: {job.schedule}</Text>
            <View style={styles.jobStatus}>
              <View 
                style={[
                  styles.statusIndicator,
                  job.enabled ? styles.statusActive : styles.statusInactive
                ]}
              />
              <Text style={styles.statusText}>
                {job.enabled ? 'Active' : 'Inactive'}
              </Text>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>Scheduler Information</Text>
        <Text style={styles.infoText}>
          • Jobs run automatically according to their schedule{'\n'}
          • Daily strategy generation creates multiple strategies{'\n'}
          • Intraday updates adjust existing strategies{'\n'}
          • All times are in UTC
        </Text>
      </View>

      <TouchableOpacity 
        style={styles.refreshButton}
        onPress={loadScheduledJobs}
      >
        <Text style={styles.refreshButtonText}>Refresh Jobs</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    color: '#666',
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  jobsList: {
    marginBottom: 20,
  },
  jobCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  jobHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  jobName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  jobSchedule: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
  jobStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  statusActive: {
    backgroundColor: '#34C759',
  },
  statusInactive: {
    backgroundColor: '#FF3B30',
  },
  statusText: {
    fontSize: 14,
    color: '#666',
  },
  infoCard: {
    backgroundColor: '#e8f4fd',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 10,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  refreshButton: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  refreshButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default SchedulerScreen;