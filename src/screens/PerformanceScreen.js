import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { useAuth } from '../context/AuthContext';
import { performanceAPI } from '../services/api';

const { width: screenWidth } = Dimensions.get('window');

const PerformanceScreen = () => {
  const [performanceData, setPerformanceData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { token } = useAuth();

  useEffect(() => {
    loadPerformanceData();
  }, []);

  const loadPerformanceData = async () => {
    try {
      setLoading(true);
      const data = await performanceAPI.getPerformance(30, token);
      setPerformanceData(data.data);
    } catch (error) {
      console.error('Failed to load performance data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading performance data...</Text>
      </View>
    );
  }

  if (!performanceData) {
    return (
      <View style={styles.center}>
        <Text>No performance data available</Text>
      </View>
    );
  }

  const chartData = {
    labels: performanceData.dates.map(date => {
      const d = new Date(date);
      return `${d.getMonth() + 1}/${d.getDate()}`;
    }),
    datasets: [
      {
        data: performanceData.equity_curve,
        color: () => '#007AFF',
        strokeWidth: 2,
      },
    ],
  };

  const pnlData = {
    labels: performanceData.dates.map(date => {
      const d = new Date(date);
      return `${d.getMonth() + 1}/${d.getDate()}`;
    }),
    datasets: [
      {
        data: performanceData.daily_pnl,
        color: () => '#34C759',
        strokeWidth: 2,
      },
    ],
  };

  const chartConfig = {
    backgroundColor: '#ffffff',
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#ffffff',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(0, 122, 255, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '4',
      strokeWidth: '2',
      stroke: '#007AFF',
    },
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Performance Summary</Text>
        <View style={styles.summaryStats}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>
              ${performanceData.total_pnl > 0 ? '+' : ''}{performanceData.total_pnl.toFixed(2)}
            </Text>
            <Text style={styles.statLabel}>Total P&L</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>
              {performanceData.total_return > 0 ? '+' : ''}{performanceData.total_return.toFixed(2)}%
            </Text>
            <Text style={styles.statLabel}>Total Return</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>
              ${performanceData.equity_curve[performanceData.equity_curve.length - 1]?.toFixed(2)}
            </Text>
            <Text style={styles.statLabel}>Current Equity</Text>
          </View>
        </View>
      </View>

      <View style={styles.chartCard}>
        <Text style={styles.chartTitle}>Equity Curve</Text>
        <LineChart
          data={chartData}
          width={screenWidth - 40}
          height={220}
          chartConfig={chartConfig}
          bezier
          style={styles.chart}
        />
      </View>

      <View style={styles.chartCard}>
        <Text style={styles.chartTitle}>Daily P&L</Text>
        <LineChart
          data={pnlData}
          width={screenWidth - 40}
          height={220}
          chartConfig={{
            ...chartConfig,
            color: (opacity = 1) => `rgba(52, 199, 89, ${opacity})`,
          }}
          bezier
          style={styles.chart}
        />
      </View>

      <View style={styles.performanceList}>
        <Text style={styles.performanceTitle}>Recent Performance</Text>
        {performanceData.dates.slice(-7).map((date, index) => (
          <View key={date} style={styles.performanceItem}>
            <Text style={styles.performanceDate}>{date}</Text>
            <Text 
              style={[
                styles.performancePnl,
                performanceData.daily_pnl[performanceData.daily_pnl.length - 7 + index] >= 0 
                  ? styles.positive 
                  : styles.negative
              ]}
            >
              {performanceData.daily_pnl[performanceData.daily_pnl.length - 7 + index] >= 0 ? '+' : ''}
              {performanceData.daily_pnl[performanceData.daily_pnl.length - 7 + index]?.toFixed(2)}
            </Text>
          </View>
        ))}
      </View>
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
  summaryCard: {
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
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  summaryStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  stat: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
  },
  chartCard: {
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
  chartTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  performanceList: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  performanceTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  performanceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  performanceDate: {
    fontSize: 14,
    color: '#666',
  },
  performancePnl: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  positive: {
    color: '#34C759',
  },
  negative: {
    color: '#FF3B30',
  },
});

export default PerformanceScreen;