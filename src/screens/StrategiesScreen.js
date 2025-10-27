import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  TextInput,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { strategiesAPI } from '../services/api';

const StrategiesScreen = () => {
  const [strategies, setStrategies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [customPrompt, setCustomPrompt] = useState('');
  const { token } = useAuth();

  useEffect(() => {
    loadRecentStrategies();
  }, []);

  const loadRecentStrategies = async () => {
    try {
      setLoading(true);
      const data = await strategiesAPI.getRecent(10, token);
      setStrategies(data.strategies);
    } catch (error) {
      console.error('Failed to load strategies:', error);
      Alert.alert('Error', 'Failed to load strategies');
    } finally {
      setLoading(false);
    }
  };

  const generateStrategy = async () => {
    if (!customPrompt.trim()) {
      Alert.alert('Error', 'Please enter a strategy description');
      return;
    }

    try {
      setGenerating(true);
      const strategyData = {
        market_conditions: "Current market conditions",
        risk_appetite: "medium",
        time_horizon: "swing",
        symbols: ["EURUSD", "GBPUSD"],
        custom_prompt: customPrompt,
      };

      const result = await strategiesAPI.generate(strategyData, token);
      setStrategies(prev => [result.strategies[0], ...prev]);
      setCustomPrompt('');
      Alert.alert('Success', 'Strategy generated successfully!');
    } catch (error) {
      console.error('Failed to generate strategy:', error);
      Alert.alert('Error', 'Failed to generate strategy');
    } finally {
      setGenerating(false);
    }
  };

  const triggerDailyGeneration = async () => {
    try {
      await strategiesAPI.triggerDaily(token);
      Alert.alert('Success', 'Daily strategy generation started');
    } catch (error) {
      console.error('Failed to trigger daily generation:', error);
      Alert.alert('Error', 'Failed to start daily generation');
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading strategies...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Trading Strategies</Text>
        <Text style={styles.subtitle}>
          AI-generated trading strategies and rules
        </Text>
      </View>

      <View style={styles.generationCard}>
        <Text style={styles.generationTitle}>Generate New Strategy</Text>
        <TextInput
          style={styles.promptInput}
          placeholder="Describe the strategy you want to generate..."
          value={customPrompt}
          onChangeText={setCustomPrompt}
          multiline
          numberOfLines={3}
        />
        <TouchableOpacity 
          style={styles.generateButton}
          onPress={generateStrategy}
          disabled={generating}
        >
          {generating ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.generateButtonText}>Generate Strategy</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.dailyButton}
          onPress={triggerDailyGeneration}
        >
          <Text style={styles.dailyButtonText}>Trigger Daily Generation</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.strategiesList}>
        <Text style={styles.strategiesTitle}>Recent Strategies</Text>
        {strategies.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No strategies generated yet</Text>
            <Text style={styles.emptySubtext}>
              Use the form above to generate your first strategy
            </Text>
          </View>
        ) : (
          strategies.map((strategy, index) => (
            <View key={index} style={styles.strategyCard}>
              <View style={styles.strategyHeader}>
                <Text style={styles.strategyName}>{strategy.name}</Text>
                <View style={styles.confidenceBadge}>
                  <Text style={styles.confidenceText}>
                    {Math.round(strategy.confidence_score * 100)}%
                  </Text>
                </View>
              </View>
              
              <Text style={styles.strategyType}>
                Type: {strategy.strategy_type}
              </Text>
              <Text style={styles.strategySymbols}>
                Symbols: {strategy.symbols.join(', ')}
              </Text>
              
              <View style={styles.rulesSection}>
                <Text style={styles.rulesTitle}>Entry Rules:</Text>
                {strategy.entry_rules.map((rule, ruleIndex) => (
                  <Text key={ruleIndex} style={styles.rule}>
                    • {rule}
                  </Text>
                ))}
              </View>

              <View style={styles.rulesSection}>
                <Text style={styles.rulesTitle}>Exit Rules:</Text>
                {strategy.exit_rules.map((rule, ruleIndex) => (
                  <Text key={ruleIndex} style={styles.rule}>
                    • {rule}
                  </Text>
                ))}
              </View>

              <Text style={styles.generatedAt}>
                Generated: {new Date(strategy.generated_at).toLocaleDateString()}
              </Text>
            </View>
          ))
        )}
      </View>

      <TouchableOpacity 
        style={styles.refreshButton}
        onPress={loadRecentStrategies}
      >
        <Text style={styles.refreshButtonText}>Refresh Strategies</Text>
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
  generationCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  generationTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  promptInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
    fontSize: 16,
    textAlignVertical: 'top',
    minHeight: 80,
  },
  generateButton: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
    marginBottom: 10,
  },
  generateButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  dailyButton: {
    backgroundColor: '#34C759',
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
  },
  dailyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  strategiesList: {
    marginBottom: 20,
  },
  strategiesTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  emptyState: {
    backgroundColor: '#fff',
    padding: 40,
    borderRadius: 10,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 5,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  strategyCard: {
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
  strategyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  strategyName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  confidenceBadge: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  confidenceText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  strategyType: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  strategySymbols: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
  },
  rulesSection: {
    marginBottom: 15,
  },
  rulesTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  rule: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
    lineHeight: 16,
  },
  generatedAt: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
  },
  refreshButton: {
    backgroundColor: '#8E8E93',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  refreshButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default StrategiesScreen;