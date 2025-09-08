import React, { useRef, useState } from 'react';
import {Picker} from '@react-native-picker/picker';
import { View, Text, Button, StyleSheet, Alert, ActivityIndicator, ScrollView, Image } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import {
  BLEPrinter,
  NetPrinter,
  USBPrinter,
  IUSBPrinter,
  IBLEPrinter,
  INetPrinter,
  ColumnAlignment,
  COMMANDS,
  RNThermalReceiptPrinter,
} from 'react-native-thermal-receipt-printer-image-qr';
const printerList: Record<string, any> = {
  ble: BLEPrinter,
  net: NetPrinter,
  usb: USBPrinter,
};

export enum DevicesEnum {
  usb = 'usb',
  net = 'net',
  blu = 'blu',
}

export interface SelectedPrinter
  extends Partial<IUSBPrinter & IBLEPrinter & INetPrinter> {
  printerType?: keyof typeof printerList;
}


const QrCodePrinterExample = ({route}: any) => {
  const qrRef = useRef<any>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [loading, setLoading] = useState(false);
    const [selectedValue, setSelectedValue] = React.useState<
    keyof typeof printerList
  >(DevicesEnum.net);
  const [devices, setDevices] = React.useState([]);
  // const [connected, setConnected] = React.useState(false);
  const [selectedPrinter, setSelectedPrinter] = React.useState<SelectedPrinter>(
    {},
  );

    const getListDevices = async () => {
      const Printer = printerList[selectedValue];
      // get list device for net printers is support scanning in local ip but not recommended
      if (selectedValue === DevicesEnum.net) {
        await Printer.init();
        setLoading(false);
        return;
      }
      requestAnimationFrame(async () => {
        try {
          await Printer.init();
          const results = await Printer.getDeviceList();
          setDevices(
            results?.map((item: any) => ({
              ...item,
              printerType: selectedValue,
            })),
          );
        } catch (err) {
          console.warn(err);
        } finally {
          setLoading(false);
        }
      });
    };


 const [selectedNetPrinter, setSelectedNetPrinter] =
    React.useState<DeviceType>({
      device_name: 'My Net Printer',
      host: '192.168.0.101', // your host
      port: PORT, // your port
      printerType: DevicesEnum.net,
    });

  const handleChangePrinterType = async (type: keyof typeof printerList) => {
      setSelectedValue(prev => {
        printerList[prev].closeConn();
        return type;
      });
      setSelectedPrinter({});
    };

  React.useEffect(() => {
    if (route.params?.printer) {
      setSelectedNetPrinter({
        ...selectedNetPrinter,
        ...route.params.printer,
      });
    }
  }, [route.params?.printer]);
  // 生成QR码并获取DataURL
  const generateQrCode = async () => {
    if (!qrRef.current) {
      Alert.alert('错误', 'QR码引用未初始化');
      return;
    }

    setLoading(true);
    try {
      // 获取QR码的DataURL
      const dataUrl = await new Promise<string>((resolve) => {
        qrRef.current.toDataURL(resolve);
      });

      setQrDataUrl(dataUrl);
      Alert.alert('成功', 'QR码已生成');
    } catch (error) {
      console.error('生成QR码错误:', error);
      Alert.alert('错误', '生成QR码失败');
    } finally {
      setLoading(false);
    }
  };

  // 打印QR码
  const connectPrint = async () => {
      await USBPrinter.connectPrinter(
                      selectedPrinter?.vendor_id || '',
                      selectedPrinter?.product_id || '',
                    );
  }

  // 打印QR码
  const printQrCode = async () => {
    if (!qrDataUrl) {
      Alert.alert('错误', '请先生成QR码');
      return;
    }

    setLoading(true);
    try {
      // 在实际应用中，这里会调用打印API
      // 首先需要从DataURL中提取纯Base64数据
      const base64Data = qrDataUrl.replace(/^data:image\/png;base64,/, '');

      // 打印QR码
      await USBPrinter.printImageBase64(base64Data, {
        width: 300, // 根据打印机调整宽度
        paddingX: 0,
      });
      // 然后发送给打印机
      console.log('打印Base64数据:', base64Data.substring(0, 100) + '...');

      Alert.alert('成功', 'QR码打印任务已发送');
    } catch (error) {
      console.error('打印错误:', error);
      Alert.alert('错误', '打印失败');
    } finally {
      setLoading(false);
    }
  };

  // 复制Base64数据到剪贴板
  const copyBase64Data = () => {
    if (!qrDataUrl) {
      Alert.alert('错误', '没有可复制的数据');
      return;
    }

    const base64Data = qrDataUrl.replace(/^data:image\/png;base64,/, '');
    // 在实际应用中，这里会使用剪贴板API
    console.log('Base64数据已复制:', base64Data.substring(0, 100) + '...');
    Alert.alert('成功', 'Base64数据已复制到控制台');
  };

const _renderOther = () => (
    <>
      <Text>Select printer: </Text>
      <Picker
        selectedValue={selectedPrinter}
        onValueChange={setSelectedPrinter}>
        {devices !== undefined &&
          devices?.length > 0 &&
          devices?.map((item: any, index) => (
            <Picker.Item
              label={item.device_name}
              value={item}
              key={`printer-item-${index}`}
            />
          ))}
      </Picker>
    </>
  );

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>QR码生成与打印示例</Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>QR码预览</Text>
        <View style={styles.qrContainer}>
          <QRCode
            value="https://example.com"
            size={200}
            color="black"
            backgroundColor="white"
            getRef={qrRef}
          />
        </View>

        <Button
          title="生成QR码"
          onPress={generateQrCode}
          disabled={loading}
        />
      </View>

      {qrDataUrl ? (
        <>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>DataURL预览</Text>
            <Image
              source={{ uri: qrDataUrl }}
              style={styles.imagePreview}
              resizeMode="contain"
            />
            <Text style={styles.dataUrlPreview}>
              {qrDataUrl.substring(0, 100)}...
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>操作</Text>
            <Text style={styles.section}>Select printer type: </Text>
                                <Picker
                                  selectedValue={selectedValue}
                                  mode="dropdown"
                                  onValueChange={handleChangePrinterType}>
                                  {Object.keys(printerList).map((item, index) => (
                                    <Picker.Item
                                      label={item.toUpperCase()}
                                      value={item}
                                      key={`printer-type-item-${index}`}
                                    />
                                  ))}
                                </Picker>
            {_renderOther()}
            <Button
                title="连接打印机"
                onPress={connectPrint}
                disabled={loading}
                color="#4caf50"
                 />
            <View style={styles.buttonSpacer} />
            <Button
              title="打印QR码"
              onPress={printQrCode}
              disabled={loading}
              color="#4caf50"
            />
            <View style={styles.buttonSpacer} />
            <Button
              title="复制Base64数据"
              onPress={copyBase64Data}
              disabled={loading}
              color="#2196f3"
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>DataURL格式说明</Text>
            <Text style={styles.formatText}>
              DataURL格式: data:[mediatype][;base64],data
            </Text>
            <Text style={styles.formatText}>
              媒体类型: image/png
            </Text>
            <Text style={styles.formatText}>
              编码: base64
            </Text>
            <Text style={styles.formatText}>
              数据长度: {qrDataUrl.length} 字符
            </Text>
            <Text style={styles.formatText}>
              Base64数据长度: {qrDataUrl.replace(/^data:image\/png;base64,/, '').length} 字符
            </Text>
          </View>
        </>
      ) : (
        <View style={styles.section}>
          <Text style={styles.instruction}>
            请先生成QR码以查看DataURL格式和内容
          </Text>
        </View>
      )}

      {loading && (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color="#0000ff" />
          <Text>处理中...</Text>
        </View>
      )}

      <View style={styles.infoSection}>
        <Text style={styles.infoTitle}>DataURL格式详解</Text>
        <Text style={styles.infoText}>
          DataURL是一种将数据嵌入URL的方案，格式为：
        </Text>
        <Text style={styles.code}>data:[&lt;mediatype&gt;][;base64],&lt;data&gt;</Text>

        <Text style={styles.infoText}>
          对于QR码，通常是PNG格式的Base64编码：
        </Text>
        <Text style={styles.code}>data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...</Text>

        <Text style={styles.infoText}>
          在打印时，需要去除前缀，只使用Base64数据部分。
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 16,
    color: '#333',
  },
  section: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  qrContainer: {
    alignItems: 'center',
    marginBottom: 16,
    padding: 16,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
  },
  imagePreview: {
    width: '100%',
    height: 200,
    backgroundColor: '#f0f0f0',
    marginBottom: 12,
  },
  dataUrlPreview: {
    fontSize: 12,
    color: '#666',
    fontFamily: 'monospace',
    backgroundColor: '#f9f9f9',
    padding: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  buttonSpacer: {
    height: 12,
  },
  formatText: {
    marginBottom: 8,
    color: '#555',
    fontFamily: 'monospace',
  },
  instruction: {
    textAlign: 'center',
    color: '#999',
    fontStyle: 'italic',
  },
  loading: {
    alignItems: 'center',
    marginVertical: 20,
  },
  infoSection: {
    backgroundColor: '#e3f2fd',
    borderRadius: 8,
    padding: 16,
    marginBottom: 20,
  },
  infoTitle: {
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#0d47a1',
    fontSize: 16,
  },
  infoText: {
    marginBottom: 8,
    color: '#37474f',
  },
  code: {
    fontFamily: 'monospace',
    backgroundColor: '#263238',
    color: '#e3f2fd',
    padding: 8,
    borderRadius: 4,
    marginBottom: 12,
    overflow: 'hidden',
  },
});

export default QrCodePrinterExample;