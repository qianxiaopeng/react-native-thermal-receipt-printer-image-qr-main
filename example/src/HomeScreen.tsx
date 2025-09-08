/* eslint-disable react-native/no-inline-styles */
import {Picker} from '@react-native-picker/picker';
import ImageResizer from 'react-native-image-resizer';
import * as React from 'react';
import { Base64 } from 'js-base64';
import {
  StyleSheet,
  View,
  Text,
  Platform,
  Alert,
  TouchableOpacity,
  Dimensions,
  TextInput,
  Image,
} from 'react-native';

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
import Loading from '../Loading';
import {DeviceType} from './FindPrinter';
import {navigate} from './App';
import AntIcon from 'react-native-vector-icons/AntDesign';
import QRCode from 'react-native-qrcode-svg';
import {useRef} from 'react';
import {Buffer} from 'buffer';

 const mockImageBase64 = "data:image/png;base64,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";

const printerList: Record<string, any> = {
  ble: BLEPrinter,
  net: NetPrinter,
  usb: USBPrinter,
};

export interface SelectedPrinter
  extends Partial<IUSBPrinter & IBLEPrinter & INetPrinter> {
  printerType?: keyof typeof printerList;
}

export const PORT: string = '9100';

export enum DevicesEnum {
  usb = 'usb',
  net = 'net',
  blu = 'blu',
}

const deviceWidth = Dimensions.get('window').width;
const EscPosEncoder = require('esc-pos-encoder');

export const HomeScreen = ({route}: any) => {
  const [selectedValue, setSelectedValue] = React.useState<
    keyof typeof printerList
  >(DevicesEnum.net);
  const [devices, setDevices] = React.useState([]);
  // const [connected, setConnected] = React.useState(false);
  const [loading, setLoading] = React.useState<boolean>(false);
  const [selectedPrinter, setSelectedPrinter] = React.useState<SelectedPrinter>(
    {},
  );
  let QrRef = useRef<any>(null);
  const [selectedNetPrinter, setSelectedNetPrinter] =
    React.useState<DeviceType>({
      device_name: 'My Net Printer',
      host: '192.168.0.101', // your host
      port: PORT, // your port
      printerType: DevicesEnum.net,
    });

  React.useEffect(() => {
    if (route.params?.printer) {
      setSelectedNetPrinter({
        ...selectedNetPrinter,
        ...route.params.printer,
      });
    }
  }, [route.params?.printer]);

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

  React.useEffect(() => {
    setLoading(true);
    getListDevices().then();
  }, [selectedValue]);

  const handleConnectSelectedPrinter = async () => {
    setLoading(true);
    const connect = async () => {
      try {
        switch (
          selectedValue === DevicesEnum.net
            ? selectedNetPrinter.printerType
            : selectedPrinter.printerType
        ) {
          case 'ble':
            if (selectedPrinter?.inner_mac_address) {
              await BLEPrinter.connectPrinter(
                selectedPrinter?.inner_mac_address || '',
              );
            }
            break;
          case 'net':
            if (!selectedNetPrinter) {
              break;
            }
            try {
              const status = await NetPrinter.connectPrinter(
                selectedNetPrinter?.host || '',
                9100,
              );
              setLoading(false);
              console.log('connect -> status', status);
              Alert.alert(
                'Connect successfully!',
                `Connected to ${status.host ?? 'Printers'} !`,
              );
              // setConnected(true);
            } catch (err) {
              Alert.alert('Connect failed!', `${err} !`);
            }
            break;
          case 'usb':
            if (selectedPrinter?.vendor_id) {
              await USBPrinter.connectPrinter(
                selectedPrinter?.vendor_id || '',
                selectedPrinter?.product_id || '',
              );
            }
            break;
          default:
        }
      } catch (err) {
        console.warn(err);
      } finally {
        setLoading(false);
      }
    };
    await connect();
  };

  const handlePrint = async () => {
    try {
      const Printer = printerList[selectedValue];
      Printer.printText('<C>sample text</C>', {
        cut: false,
      });
      Printer.printImage(
        'https://sportshub.cbsistatic.com/i/2021/04/09/9df74632-fde2-421e-bc6f-d4bf631bf8e5/one-piece-trafalgar-law-wano-anime-1246430.jpg',
      );
      Printer.printBill('<C>sample text</C>');
    } catch (err) {
      console.warn(err);
    }
  };

  const handlePrintBill = async () => {
    let address = '2700 S123 Grand Ave, Los Angeles, CA 90007223, USA.';
    const BOLD_ON = COMMANDS.TEXT_FORMAT.TXT_BOLD_ON;
    const BOLD_OFF = COMMANDS.TEXT_FORMAT.TXT_BOLD_OFF;
    const CENTER = COMMANDS.TEXT_FORMAT.TXT_ALIGN_CT;
    const OFF_CENTER = COMMANDS.TEXT_FORMAT.TXT_ALIGN_LT;
    try {
      const getDataURL = () => {
        (QrRef as any).toDataURL(callback);
      };
      const callback = async (dataURL: string) => {
        let qrProcessed = dataURL.replace(/(\r\n|\n|\r)/gm, '');
        // Can print android and ios with the same type or with encoder for android
        if (Platform.OS === 'android' || Platform.OS === 'ios') {
          const Printer: typeof NetPrinter = printerList[selectedValue];
          Printer.printImage(
            `https://sportshub.cbsistatic.com/i/2021/04/09/9df74632-fde2-421e-bc6f-d4bf631bf8e5/one-piece-trafalgar-law-wano-anime-1246430.jpg`,
            {
              imageWidth: 40,
              imageHeight: 40,
            },
          );
          Printer.printText(`${CENTER}${BOLD_ON} BILLING ${BOLD_OFF}\n`);
          Printer.printText(`${CENTER}${address}${OFF_CENTER}`);
          Printer.printText('090 3399 031 555\n');
          Printer.printText(`Date : 15- 09 - 2021 /15 : 29 : 57 / Admin`);
          Printer.printText(`Product : Total - 4 / No. (1,2,3,4)\n`);
          Printer.printText(
            `${CENTER}${COMMANDS.HORIZONTAL_LINE.HR_80MM}${CENTER}`,
          );
          let orderList = [
            ['1. Skirt Palas Labuh Muslimah Fashion', 'x2', '500$'],
            ['2. BLOUSE ROPOL VIRAL MUSLIMAH FASHION', 'x4222', '500$'],
            [
              '3. Women Crew Neck Button Down Ruffle Collar Loose Blouse',
              'x1',
              '30000000000000$',
            ],
            ['4. Retro Buttons Up Full Sleeve Loose', 'x10', '200$'],
            ['5. Retro Buttons Up', 'x10', '200$'],
          ];
          let columnAlignment = [
            ColumnAlignment.LEFT,
            ColumnAlignment.CENTER,
            ColumnAlignment.RIGHT,
          ];
          let columnWidth = [46 - (7 + 12), 7, 12];
          const header = ['Product list', 'Qty', 'Price'];
          Printer.printColumnsText(header, columnWidth, columnAlignment, [
            `${BOLD_ON}`,
            '',
            '',
          ]);
          Printer.printText(
            `${CENTER}${COMMANDS.HORIZONTAL_LINE.HR3_80MM}${CENTER}`,
          );
          for (let i in orderList) {
            Printer.printColumnsText(
              orderList[i],
              columnWidth,
              columnAlignment,
              [`${BOLD_OFF}`, '', ''],
            );
          }
          Printer.printText(`\n`);
          Printer.printImageBase64(qrProcessed, {
            imageWidth: 200,
            imageHeight: 200,
          });
          Printer.printBill(`${CENTER}Thank you\n`, {beep: false});
        } else {
          // optional for android
          // android--
          const Printer = printerList[selectedValue];
          const encoder = new EscPosEncoder();
          let _encoder = encoder
            .initialize()
            .align('center')
            .line('BILLING')
            .qrcode('https://nielsleenheer.com')
            .encode();
          let base64String = Buffer.from(_encoder).toString('base64');
          Printer.printRaw(base64String);
        }
      };
      getDataURL();
    } catch (err) {
      console.warn(err);
    }
  };

  const handlePrintBillWithImage = async () => {
      const getDataURL = () => {
              (QrRef as any).toDataURL(callback);
            };
       const Printer: typeof NetPrinter = printerList[selectedValue];
//     Printer.printImage(
//       'https://media-cdn.tripadvisor.com/media/photo-m/1280/1b/3a/bd/b5/the-food-bill.jpg',
//       {
//         imageWidth: 50,
//          imageHeight: 25,
// //         paddingX: 100
//       },
//     );
      const callback = async (dataURL: string) => {
          let qrProcessed = dataURL.replace(/(\r\n|\n|\r)/gm, '');
        Printer.printImageBase64(
           qrProcessed,
           {
             imageWidth: 50,
              imageHeight: 50,
     //         paddingX: 100
           },
         );
     }
  getDataURL();

//     Printer.printBill('', {beep: false});
  };


function base64ToArrayBuffer(base64) {
        const binaryString = atob(base64);
        const length = binaryString.length;
        const bytes = new Uint8Array(length);
        for (let i = 0; i < length; i++) {
            bytes[i] = binaryString.charCodeAt(i);
        }
        return bytes.buffer;
    }

  const handleChangePrinterType = async (type: keyof typeof printerList) => {
    setSelectedValue(prev => {
      printerList[prev].closeConn();
      return type;
    });
    setSelectedPrinter({});
  };

  const findPrinter = () => {
    navigate('Find');
  };

  const onChangeText = (text: string) => {
    setSelectedNetPrinter({...selectedNetPrinter, host: text});
  };

  const _renderNet = () => (
    <>
      <Text style={[styles.text, {color: 'black', marginLeft: 0}]}>
        Your printer ip....
      </Text>
      <TextInput
        style={{
          borderBottomWidth: 1,
          height: 45,
        }}
        placeholder={'Your printer port...'}
        value={selectedNetPrinter?.host}
        onChangeText={onChangeText}
      />
      <View
        style={{
          marginTop: 10,
        }}>
        <TouchableOpacity
          style={[styles.button, {backgroundColor: 'grey', height: 30}]}
          // disabled={!selectedPrinter?.device_name}
          onPress={findPrinter}>
          <AntIcon name={'search1'} color={'white'} size={18} />
          <Text style={styles.text}>Find your printers</Text>
        </TouchableOpacity>
      </View>
    </>
  );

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


    <View style={styles.container}>
      {/* Printers option */}

      <View style={styles.section}>
        <Text style={styles.title}>Select printer type: </Text>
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
      </View>
      {/* Printers List */}
      <View style={styles.section}>
        {/*{selectedValue === 'net' ? _renderNet() : _renderOther()}*/}
        {_renderOther()}
        {/* Buttons Connect */}
        <View
          style={[
            styles.buttonContainer,
            {
              marginTop: 50,
            },
          ]}>
          <TouchableOpacity
            style={styles.button}
            onPress={handleConnectSelectedPrinter}>
            <AntIcon name={'disconnect'} color={'white'} size={18} />
            <Text style={styles.text}>Connect</Text>
          </TouchableOpacity>
        </View>
        {/* Button Print sample */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.button, {backgroundColor: 'blue'}]}
            onPress={handlePrint}>
            <AntIcon name={'printer'} color={'white'} size={18} />
            <Text style={styles.text}>Print sample</Text>
          </TouchableOpacity>
        </View>
        {/* Button Print bill */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.button, {backgroundColor: 'blue'}]}
            onPress={handlePrintBill}>
            <AntIcon name={'profile'} color={'white'} size={18} />
            <Text style={styles.text}>Print bill</Text>
          </TouchableOpacity>
        </View>
        {/* Button Print bill With Image */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.button, {backgroundColor: 'blue'}]}
            onPress={handlePrintBillWithImage}>
            <AntIcon name={'profile'} color={'white'} size={18} />
            <Text style={styles.text}>Print bill With Image</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.qr}>
          <QRCode value="https://vernpos-onlineorder.vercel.app/store14?t_no=7&qr=eb8977fae3cbd78171af1236d19e77fa16cd9542796421b8342c668d547722" getRef={(el: any) => (QrRef = el)} />
        </View>
      </View>
      <Loading loading={loading} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  section: {},
  rowDirection: {
    flexDirection: 'row',
  },
  buttonContainer: {
    marginTop: 10,
  },
  button: {
    flexDirection: 'row',
    height: 40,
    width: deviceWidth / 1.5,
    alignSelf: 'center',
    backgroundColor: 'green',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 5,
  },
  text: {
    color: 'white',
    fontSize: 17,
    fontWeight: 'bold',
    marginLeft: 5,
  },
  title: {
    color: 'black',
    fontSize: 15,
    fontWeight: 'bold',
    marginLeft: 5,
  },
  qr: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
});